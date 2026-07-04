import React, { useState } from "react";
import { ChefHat, Sparkles, AlertTriangle } from "lucide-react";
import type { MealGenerateRequest } from "../api/client";

interface DayInputFormProps {
  onSubmit: (inputs: MealGenerateRequest) => void;
  isLoading: boolean;
  apiKeyMissing: boolean;
}

const DIET_OPTIONS = [
  { id: "Veg", name: "Vegetarian (Veg)", icon: "🥬" },
  { id: "Non-Veg", name: "Standard (Non-Veg)", icon: "🥩" },
];

const MEAL_OPTIONS = [
  { id: "Breakfast", name: "Breakfast", icon: "🍳" },
  { id: "Lunch", name: "Lunch", icon: "🥗" },
  { id: "Dinner", name: "Dinner", icon: "🍲" },
];

const EQUIPMENT_OPTIONS = ["Stove", "Oven", "Microwave", "Air Fryer", "Slow Cooker"];

export const DayInputForm: React.FC<DayInputFormProps> = ({
  onSubmit,
  isLoading,
  apiKeyMissing,
}) => {
  const [budget, setBudget] = useState(15);
  const [diet, setDiet] = useState("Veg");
  const [mealType, setMealType] = useState("Breakfast");
  const [peopleCount, setPeopleCount] = useState(1);
  const [equipment, setEquipment] = useState<string[]>(["Stove", "Microwave"]);
  const [customInstructions, setCustomInstructions] = useState("");

  const handleEquipmentToggle = (item: string) => {
    if (equipment.includes(item)) {
      setEquipment(equipment.filter((e) => e !== item));
    } else {
      setEquipment([...equipment, item]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Auto-calculate the current formatted date and time to pass to backend/LLM
    const currentLocalStr = new Date().toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    onSubmit({
      meal_type: mealType,
      diet,
      budget,
      current_datetime: currentLocalStr,
      people_count: peopleCount,
      equipment,
      custom_instructions: customInstructions.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel p-5 flex flex-col gap-5 overflow-y-auto max-h-[85vh]">
      <div className="flex items-center gap-2 border-b border-gray-800 pb-3">
        <ChefHat className="w-6 h-6 text-teal-400" />
        <h2 className="text-lg font-bold tracking-wide title-glow">PLAN YOUR MEAL</h2>
      </div>

      {apiKeyMissing && (
        <div className="bg-amber-950/30 border border-amber-500/30 text-amber-300 p-3 rounded-lg flex gap-2 text-xs">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Gemini API Key missing!</strong> Please save your key in the settings panel above before generating.
          </div>
        </div>
      )}

      {/* Meal Selection */}
      <div>
        <label className="text-xs font-semibold text-gray-300 block mb-2">MEAL OPTION</label>
        <div className="grid grid-cols-3 gap-2">
          {MEAL_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMealType(opt.id)}
              className={`p-2 rounded-lg flex flex-col items-center justify-center border transition-all text-xs ${
                mealType === opt.id
                  ? "border-teal-500 bg-teal-500/10 text-white font-medium shadow-sm"
                  : "border-gray-800 hover:border-gray-700 bg-white/2"
              }`}
            >
              <span className="text-lg mb-1">{opt.icon}</span>
              <span>{opt.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Diet Selection */}
      <div>
        <label className="text-xs font-semibold text-gray-300 block mb-2">DIET TYPE</label>
        <div className="grid grid-cols-2 gap-2.5">
          {DIET_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDiet(opt.id)}
              className={`p-2.5 rounded-lg flex items-center justify-center gap-2 border transition-all text-xs ${
                diet === opt.id
                  ? "border-purple-500 bg-purple-500/10 text-white font-semibold"
                  : "border-gray-800 hover:border-gray-700 bg-white/2"
              }`}
            >
              <span>{opt.icon}</span>
              <span>{opt.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Budget */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-xs font-semibold text-gray-300">MEAL BUDGET LIMIT</label>
          <span className="text-sm font-bold text-teal-400 font-mono">${budget} USD</span>
        </div>
        <input
          type="range"
          min="2"
          max="50"
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-[10px] text-gray-500 mt-1">
          <span>$2</span>
          <span>$25</span>
          <span>$50</span>
        </div>
      </div>

      {/* Servings */}
      <div>
        <label className="text-xs font-semibold text-gray-300 block mb-1.5">SERVINGS (PEOPLE)</label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPeopleCount(Math.max(1, peopleCount - 1))}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            -
          </button>
          <input
            type="number"
            min="1"
            value={peopleCount}
            readOnly
            className="w-full text-center text-xs font-semibold py-1.5"
          />
          <button
            type="button"
            onClick={() => setPeopleCount(peopleCount + 1)}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            +
          </button>
        </div>
      </div>

      {/* Kitchen Equipment */}
      <div>
        <label className="text-xs font-semibold text-gray-300 block mb-2">AVAILABLE KITCHEN GEAR</label>
        <div className="flex flex-wrap gap-1.5">
          {EQUIPMENT_OPTIONS.map((item) => {
            const selected = equipment.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => handleEquipmentToggle(item)}
                className={`px-3 py-1.5 rounded-full border text-[11px] font-medium transition-all ${
                  selected
                    ? "border-purple-500 bg-purple-500/15 text-purple-300"
                    : "border-gray-800 text-gray-400 bg-white/2 hover:border-gray-700"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Note */}
      <div>
        <label className="text-xs font-semibold text-gray-300 block mb-1.5">SPECIAL INSTRUCTIONS (OPTIONAL)</label>
        <textarea
          rows={3}
          value={customInstructions}
          onChange={(e) => setCustomInstructions(e.target.value)}
          placeholder="e.g. Extra spicy, lactose-free, quick 10-min prep..."
          className="w-full text-xs resize-none"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading || apiKeyMissing}
        className="btn-primary w-full text-sm font-semibold tracking-wide py-3 mt-1 flex items-center justify-center"
      >
        {isLoading ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Generating Meal...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            GENERATE MEAL RECIPE
          </>
        )}
      </button>
    </form>
  );
};
