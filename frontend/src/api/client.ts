const BASE_URL = "http://127.0.0.1:8000/api";

export interface MealGenerateRequest {
  meal_type: string;
  diet: string;
  budget: number;
  current_datetime: string;
  people_count: number;
  equipment: string[];
  custom_instructions?: string;
}

export interface GroceryItem {
  name: string;
  category: string;
  estimated_cost: number;
  required_qty: string;
  purchased: boolean;
}

export interface InstructionStep {
  text: string;
  completed: boolean;
}

export interface MealResponse {
  id?: number;
  created_at?: string;
  meal_type: string;
  diet: string;
  budget: number;
  current_datetime?: string;
  recipe_name: string;
  prep_time_mins: number;
  cook_time_mins: number;
  instructions: InstructionStep[];
  grocery_list: GroceryItem[];
  substitutions: Record<string, string[]>;
}

export const api = {
  async generateMeal(request: MealGenerateRequest, apiKey?: string): Promise<MealResponse> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (apiKey) {
      headers["X-Gemini-Key"] = apiKey;
    }

    const response = await fetch(`${BASE_URL}/meals/generate`, {
      method: "POST",
      headers,
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.detail || "Failed to generate meal from backend");
    }

    return response.json();
  },

  async generateSubstitutions(mealId: number, apiKey?: string): Promise<MealResponse> {
    const headers: Record<string, string> = {};
    if (apiKey) {
      headers["X-Gemini-Key"] = apiKey;
    }

    const response = await fetch(`${BASE_URL}/meals/${mealId}/substitutions`, {
      method: "POST",
      headers,
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.detail || "Failed to generate substitutions from backend");
    }

    return response.json();
  },

  async getMeals(): Promise<MealResponse[]> {
    const response = await fetch(`${BASE_URL}/meals`);
    if (!response.ok) {
      throw new Error("Failed to fetch saved meals list");
    }
    return response.json();
  },

  async getMeal(id: number): Promise<MealResponse> {
    const response = await fetch(`${BASE_URL}/meals/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch meal with ID ${id}`);
    }
    return response.json();
  },

  async updateGrocery(id: number, groceryList: GroceryItem[]): Promise<MealResponse> {
    const response = await fetch(`${BASE_URL}/meals/${id}/grocery`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(groceryList),
    });
    if (!response.ok) {
      throw new Error("Failed to sync grocery list with database");
    }
    return response.json();
  },

  async updateInstructions(id: number, instructions: InstructionStep[]): Promise<MealResponse> {
    const response = await fetch(`${BASE_URL}/meals/${id}/instructions`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(instructions),
    });
    if (!response.ok) {
      throw new Error("Failed to sync instructions checklist with database");
    }
    return response.json();
  },
};
