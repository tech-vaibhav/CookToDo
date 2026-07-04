import React from "react";
import { History, Calendar, DollarSign, ChefHat, Sparkles } from "lucide-react";
import type { MealResponse } from "../api/client";

interface PlanHistoryProps {
  plans: MealResponse[];
  onSelectPlan: (plan: MealResponse) => void;
  activePlanId?: number;
}

export const PlanHistory: React.FC<PlanHistoryProps> = ({
  plans,
  onSelectPlan,
  activePlanId,
}) => {
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Unknown Date";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="glass-panel p-4 flex flex-col max-h-[300px] overflow-hidden">
      <div className="flex items-center gap-2 mb-3 flex-shrink-0">
        <History className="w-5 h-5 text-purple-400" />
        <h3 className="font-semibold text-sm tracking-wide text-gray-200">
          SAVED MEALS HISTORY
        </h3>
      </div>

      <div className="overflow-y-auto flex-1 pr-1 flex flex-col gap-2">
        {plans.length === 0 ? (
          <div className="text-xs text-gray-500 text-center py-6">
            No saved meals yet. Generate your first meal above!
          </div>
        ) : (
          plans.map((p) => {
            const isActive = p.id === activePlanId;
            return (
              <div
                key={p.id}
                onClick={() => onSelectPlan(p)}
                className={`glass-card p-3 text-left cursor-pointer border transition-all ${
                  isActive
                    ? "border-purple-500 bg-purple-500/10"
                    : "border-transparent hover:border-gray-700 bg-white/5"
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-gray-300 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-purple-400" />
                    {formatDate(p.created_at)}
                  </span>
                  {isActive && (
                    <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/30">
                      Active
                    </span>
                  )}
                </div>

                <div className="text-xs font-bold text-white mb-2 truncate">
                  {p.recipe_name}
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-gray-400">
                  <span className="flex items-center gap-0.5">
                    <ChefHat className="w-3 h-3 text-teal-400" />
                    {p.meal_type}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    {p.diet}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <DollarSign className="w-3 h-3 text-emerald-400" />
                    ${p.budget}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
