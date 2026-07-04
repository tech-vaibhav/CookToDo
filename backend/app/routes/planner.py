from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models import MealPlan as DBMealPlan
from app.schemas.plan import (
    MealGenerateRequest,
    MealResponse,
    GeneratedMealSchema,
    SubstitutionsSchema,
    GroceryItem,
    InstructionStep
)
from app.services.planner import generate_meal, generate_substitutions

router = APIRouter(prefix="/api")

@router.post("/meals/generate", response_model=MealResponse)
def create_meal(
    request: MealGenerateRequest,
    x_gemini_key: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    try:
        # 1. Generate the meal and ingredients
        generated: GeneratedMealSchema = generate_meal(request, api_key=x_gemini_key)
        
        # 2. Format instructions as InstructionStep objects
        formatted_instructions = [
            {"text": step, "completed": False} for step in generated.instructions
        ]
        
        # 3. Format grocery list
        formatted_grocery = [
            {
                "name": item.name,
                "category": item.category,
                "estimated_cost": item.estimated_cost,
                "required_qty": item.required_qty,
                "purchased": False
            }
            for item in generated.grocery_list
        ]
        
        # 4. Save to PostgreSQL database (substitutions initialized empty)
        db_meal = DBMealPlan(
            meal_type=request.meal_type,
            diet=request.diet,
            budget=request.budget,
            current_datetime=request.current_datetime,
            recipe_name=generated.recipe_name,
            prep_time_mins=generated.prep_time_mins,
            cook_time_mins=generated.cook_time_mins,
            instructions=formatted_instructions,
            grocery_list=formatted_grocery,
            substitutions={}
        )
        db.add(db_meal)
        db.commit()
        db.refresh(db_meal)
        
        return db_meal
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
         raise HTTPException(status_code=500, detail=str(e))

@router.post("/meals/{meal_id}/substitutions", response_model=MealResponse)
def create_substitutions(
    meal_id: int,
    x_gemini_key: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    # 1. Load the meal plan from DB
    db_meal = db.query(DBMealPlan).filter(DBMealPlan.id == meal_id).first()
    if not db_meal:
        raise HTTPException(status_code=404, detail="Meal not found")
        
    try:
        # 2. Collect recipe name, ingredients, and instructions text for GenAI prompt
        ingredients_list = [item["name"] for item in db_meal.grocery_list]
        instructions_list = [step["text"] for step in db_meal.instructions]
        
        # 3. Call Gemini to calculate substitutions
        generated_subs: SubstitutionsSchema = generate_substitutions(
            recipe_name=db_meal.recipe_name,
            ingredients=ingredients_list,
            instructions=instructions_list,
            api_key=x_gemini_key
        )
        
        # 4. Save the generated substitutions to DB
        db_meal.substitutions = generated_subs.substitutions
        db.commit()
        db.refresh(db_meal)
        
        return db_meal
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
         raise HTTPException(status_code=500, detail=str(e))

@router.get("/meals", response_model=List[MealResponse])
def get_meals(db: Session = Depends(get_db)):
    # Retrieve meal plan history, newest first
    meals = db.query(DBMealPlan).order_by(DBMealPlan.id.desc()).limit(50).all()
    return meals

@router.get("/meals/{meal_id}", response_model=MealResponse)
def get_meal(meal_id: int, db: Session = Depends(get_db)):
    db_meal = db.query(DBMealPlan).filter(DBMealPlan.id == meal_id).first()
    if not db_meal:
        raise HTTPException(status_code=404, detail="Meal not found")
    return db_meal

@router.put("/meals/{meal_id}/grocery", response_model=MealResponse)
def update_grocery_list(
    meal_id: int,
    grocery_list: List[GroceryItem],
    db: Session = Depends(get_db)
):
    db_meal = db.query(DBMealPlan).filter(DBMealPlan.id == meal_id).first()
    if not db_meal:
        raise HTTPException(status_code=404, detail="Meal not found")
        
    db_meal.grocery_list = [item.model_dump() for item in grocery_list]
    db.commit()
    db.refresh(db_meal)
    return db_meal

@router.put("/meals/{meal_id}/instructions", response_model=MealResponse)
def update_instructions(
    meal_id: int,
    instructions: List[InstructionStep],
    db: Session = Depends(get_db)
):
    db_meal = db.query(DBMealPlan).filter(DBMealPlan.id == meal_id).first()
    if not db_meal:
        raise HTTPException(status_code=404, detail="Meal not found")
        
    db_meal.instructions = [step.model_dump() for step in instructions]
    db.commit()
    db.refresh(db_meal)
    return db_meal
