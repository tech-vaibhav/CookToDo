import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, JSON
from app.database import Base

class MealPlan(Base):
    __tablename__ = "meals"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Inputs
    meal_type = Column(String, nullable=False) # Breakfast, Lunch, Dinner
    diet = Column(String, nullable=False)      # Veg, Non-Veg
    budget = Column(Float, nullable=False)
    current_datetime = Column(String, nullable=True)
    
    # Generated Outputs
    recipe_name = Column(String, nullable=False)
    prep_time_mins = Column(Integer, nullable=False)
    cook_time_mins = Column(Integer, nullable=False)
    instructions = Column(JSON, nullable=False)   # List of dicts: [{"text": "...", "completed": bool}]
    grocery_list = Column(JSON, nullable=False)   # List of dicts: [{"name": "...", "category": "...", "estimated_cost": float, "required_qty": "...", "purchased": bool}]
    substitutions = Column(JSON, nullable=False)  # Map: {"ingredient": ["alternative1", "alternative2"]}
