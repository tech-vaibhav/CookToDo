import os
import json
import google.generativeai as genai
from app.config import settings
from app.schemas.plan import MealGenerateRequest, GeneratedMealSchema, SubstitutionsSchema

def generate_meal(request: MealGenerateRequest, api_key: str = None) -> GeneratedMealSchema:
    active_key = api_key or settings.GEMINI_API_KEY
    if not active_key:
        raise ValueError("Google Gemini API key is missing. Please configure it in the settings panel or the backend .env file.")
        
    genai.configure(api_key=active_key)
    
    current_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    prompt_path = os.path.join(current_dir, "prompts", "meal_planner_prompt.txt")
    
    if not os.path.exists(prompt_path):
        raise FileNotFoundError(f"Meal planner prompt file not found at: {prompt_path}")
        
    with open(prompt_path, "r", encoding="utf-8") as f:
        system_prompt = f.read()

    user_prompt = f"""
    Please generate a custom meal matching the schema constraints:
    - Meal Type: {request.meal_type}
    - Diet Constraint: {request.diet}
    - Target Budget: ${request.budget:.2f} USD
    - Current Datetime: {request.current_datetime}
    - Servings (People Count): {request.people_count}
    - Available Equipment: {", ".join(request.equipment) if request.equipment else "None (Stove/Standard)"}
    - Special Instructions: {request.custom_instructions or "None"}
    """
    
    model = genai.GenerativeModel("gemini-1.5-flash")
    
    try:
        response = model.generate_content(
            f"{system_prompt}\n\nUser Input Details:\n{user_prompt}",
            generation_config={
                "response_mime_type": "application/json",
                "response_schema": GeneratedMealSchema
            }
        )
        data = json.loads(response.text)
        return GeneratedMealSchema(**data)
    except Exception as e:
        try:
            response = model.generate_content(
                f"{system_prompt}\n\nUser Input Details:\n{user_prompt}\n\nEnsure output is pure JSON matching the GeneratedMealSchema model.",
                generation_config={
                    "response_mime_type": "application/json"
                }
            )
            data = json.loads(response.text)
            return GeneratedMealSchema(**data)
        except Exception as inner_e:
            raise RuntimeError(f"Gemini Meal Planner generation error: {str(e)} (Fallback error: {str(inner_e)})")

def generate_substitutions(recipe_name: str, ingredients: list[str], instructions: list[str], api_key: str = None) -> SubstitutionsSchema:
    active_key = api_key or settings.GEMINI_API_KEY
    if not active_key:
        raise ValueError("Google Gemini API key is missing. Please configure it in the settings panel or the backend .env file.")
        
    genai.configure(api_key=active_key)
    
    current_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    prompt_path = os.path.join(current_dir, "prompts", "substitutions_prompt.txt")
    
    if not os.path.exists(prompt_path):
        raise FileNotFoundError(f"Substitutions prompt file not found at: {prompt_path}")
        
    with open(prompt_path, "r", encoding="utf-8") as f:
        system_prompt = f.read()

    user_prompt = f"""
    Please generate substitutions for:
    - Recipe Name: {recipe_name}
    - Ingredients: {ingredients}
    - Cooking Steps: {instructions}
    """
    
    model = genai.GenerativeModel("gemini-1.5-flash")
    
    try:
        response = model.generate_content(
            f"{system_prompt}\n\nInputs:\n{user_prompt}",
            generation_config={
                "response_mime_type": "application/json",
                "response_schema": SubstitutionsSchema
            }
        )
        data = json.loads(response.text)
        return SubstitutionsSchema(**data)
    except Exception as e:
        try:
            response = model.generate_content(
                f"{system_prompt}\n\nInputs:\n{user_prompt}\n\nEnsure output is valid JSON strictly matching the SubstitutionsSchema model.",
                generation_config={
                    "response_mime_type": "application/json"
                }
            )
            data = json.loads(response.text)
            return SubstitutionsSchema(**data)
        except Exception as inner_e:
            raise RuntimeError(f"Gemini Substitutions generation error: {str(e)} (Fallback error: {str(inner_e)})")
