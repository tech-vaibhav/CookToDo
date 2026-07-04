import React from "react";
import { Clock, ChefHat, Play, CheckCircle2, Circle } from "lucide-react";
import type { InstructionStep } from "../api/client";

interface MealPlanCardsProps {
  recipeName: string;
  prepTimeMins: number;
  cookTimeMins: number;
  instructions: InstructionStep[];
  onToggleInstruction: (index: number) => void;
  onStartTimer: (minutes: number, label: string) => void;
}

export const MealPlanCards: React.FC<MealPlanCardsProps> = ({
  recipeName,
  prepTimeMins,
  cookTimeMins,
  instructions,
  onToggleInstruction,
  onStartTimer,
}) => {
  // Helper to extract a number of minutes from instruction strings (e.g. "boil for 10 minutes")
  // so we can display a quick start timer next to it automatically!
  const detectMinutes = (stepText: string): number | null => {
    const regexes = [
      /(\d+)\s*mins?/i,
      /(\d+)\s*minutes?/i,
      /simmer\s+for\s+(\d+)/i,
      /bake\s+for\s+(\d+)/i,
      /cook\s+for\s+(\d+)/i,
      /boil\s+for\s+(\d+)/i,
    ];
    for (const regex of regexes) {
      const match = stepText.match(regex);
      if (match && match[1]) {
        const val = parseInt(match[1], 10);
        if (val > 0 && val <= 180) return val;
      }
    }
    return null;
  };

  return (
    <div className="glass-panel p-5 flex-1 min-h-[380px] flex flex-col">
      <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-3 flex-shrink-0">
        <ChefHat className="w-5 h-5 text-teal-400" />
        <h3 className="font-bold text-sm tracking-wide text-gray-200 uppercase">
          RECIPE DIRECTIONS & STEPS
        </h3>
      </div>

      <div className="flex-1 flex flex-col md:grid md:grid-cols-5 md:gap-5 overflow-y-auto pr-1">
        {/* Left block: Dish header, prep times */}
        <div className="md:col-span-2 border-b md:border-b-0 md:border-r border-gray-800 pb-4 md:pb-0 md:pr-4 flex flex-col gap-4">
          <div>
            <span className="text-[10px] bg-teal-500/10 text-teal-300 font-semibold px-2 py-0.5 rounded border border-teal-500/20 uppercase tracking-wide">
              Active Meal Recipe
            </span>
            <h3 className="text-base font-bold text-white tracking-wide leading-tight mt-2">
              {recipeName}
            </h3>
            <div className="flex flex-col gap-2 mt-3.5">
              <div className="flex items-center gap-2 text-xs text-gray-400 bg-white/2 p-2.5 rounded border border-gray-800/40">
                <Clock className="w-4 h-4 text-teal-400" />
                <span>Prep Duration: <strong>{prepTimeMins} mins</strong></span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400 bg-white/2 p-2.5 rounded border border-gray-800/40">
                <ChefHat className="w-4 h-4 text-purple-400" />
                <span>Cooking Duration: <strong>{cookTimeMins} mins</strong></span>
              </div>
            </div>
          </div>

          <div className="bg-indigo-950/20 border border-indigo-500/15 p-3.5 rounded-xl text-xs text-gray-400 mt-2">
            <span className="font-semibold text-indigo-300 block mb-1">💡 Cooking Tip</span>
            Check off steps on the right as you complete them to keep your prep organized. Start kitchen timers directly from matching instructions.
          </div>
        </div>

        {/* Right block: Cooking Instructions with checkboxes */}
        <div className="md:col-span-3 pt-4 md:pt-0 flex flex-col gap-3">
          <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wide">
            Stepwise Cooking Checklist
          </h4>
          <ol className="flex flex-col gap-3.5 pl-0 m-0 list-none">
            {instructions.map((step, idx) => {
              const timerMins = detectMinutes(step.text);
              return (
                <div
                  key={idx}
                  className={`flex gap-3 bg-white/2 border p-3.5 rounded-xl items-start transition-all ${
                    step.completed
                      ? "border-emerald-500/20 bg-emerald-500/2 opacity-65"
                      : "border-gray-800/50 hover:border-gray-800"
                  }`}
                >
                  {/* Step checkbox */}
                  <button
                    onClick={() => onToggleInstruction(idx)}
                    className="bg-transparent border-none p-0 cursor-pointer text-gray-500 hover:text-teal-400 mt-0.5 flex-shrink-0"
                  >
                    {step.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>

                  <div className="flex-1">
                    <p className={`text-xs leading-relaxed pr-6 ${
                      step.completed ? "line-through text-gray-500" : "text-gray-300"
                    }`}>
                      {step.text}
                    </p>
                    
                    {timerMins && !step.completed && (
                      <button
                        onClick={() => onStartTimer(timerMins, `Step ${idx + 1}: ${step.text.substring(0, 30)}...`)}
                        className="mt-2 text-[10px] btn-primary flex items-center gap-1 rounded px-2.5 py-1"
                        style={{ padding: "4px 8px" }}
                      >
                        <Play className="w-2.5 h-2.5" /> Start Timer ({timerMins} min)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
};
