from pydantic import BaseModel, Field
from typing import List, Dict, Optional
from datetime import datetime

class MealGenerateRequest(BaseModel):
    meal_type: str = Field(..., description="Meal type option: 'Breakfast', 'Lunch', or 'Dinner'")
    diet: str = Field(..., description="Dietary option: 'Veg' or 'Non-Veg'")
    budget: float = Field(..., description="User's budget for the meal in USD")
    current_datetime: str = Field(..., description="Current system date and time, e.g. '2026-07-04 11:00 AM'")
    people_count: int = Field(default=1, description="Number of people to cook for")
    equipment: List[str] = Field(default=[], description="Available cooking equipment")
    custom_instructions: Optional[str] = Field(default=None, description="Any other preferences or note")

class GroceryItem(BaseModel):
    name: str
    category: str = Field(..., description="Produce, Dairy, Meat, Pantry, Bakery, etc.")
    estimated_cost: float
    required_qty: str
    purchased: bool = False

class InstructionStep(BaseModel):
    text: str
    completed: bool = False

class GeneratedMealSchema(BaseModel):
    recipe_name: str = Field(..., description="Name of the recipe dish")
    prep_time_mins: int = Field(..., description="Preparation time in minutes")
    cook_time_mins: int = Field(..., description="Active cooking time in minutes")
    instructions: List[str] = Field(..., description="Stepwise directions / instructions to cook the meal")
    grocery_list: List[GroceryItem] = Field(..., description="Strict grocery list of required ingredients with estimated costs")

class SubstitutionsSchema(BaseModel):
    substitutions: Dict[str, List[str]] = Field(..., description="Map of ingredient name to list of standard substitutions/swaps")

class MealResponse(BaseModel):
    id: Optional[int] = None
    created_at: Optional[datetime] = None
    meal_type: str
    diet: str
    budget: float
    current_datetime: Optional[str] = None
    recipe_name: str
    prep_time_mins: int
    cook_time_mins: int
    instructions: List[InstructionStep]
    grocery_list: List[GroceryItem]
    substitutions: Dict[str, List[str]]
