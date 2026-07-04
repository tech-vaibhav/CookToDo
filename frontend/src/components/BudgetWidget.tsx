import React from "react";
import { DollarSign, CheckCircle2, AlertTriangle, AlertCircle } from "lucide-react";
import type { GroceryItem } from "../api/client";

interface BudgetWidgetProps {
  budgetLimit: number;
  groceryList: GroceryItem[];
}

export const BudgetWidget: React.FC<BudgetWidgetProps> = ({
  budgetLimit,
  groceryList,
}) => {
  const totalCost = groceryList.reduce((sum, item) => sum + item.estimated_cost, 0);
  const spentCost = groceryList.filter(i => i.purchased).reduce((sum, item) => sum + item.estimated_cost, 0);
  
  let status = "Under Budget";
  let statusColor = "text-teal-400";
  let statusBg = "bg-teal-500/10";
  let statusBorder = "border-teal-500/30";
  let progressBg = "bg-gradient-to-r from-teal-400 to-indigo-500";
  let icon = <CheckCircle2 className="w-5 h-5 text-teal-400" />;

  if (totalCost > budgetLimit) {
    status = "Over Budget";
    statusColor = "text-rose-400";
    statusBg = "bg-rose-500/10";
    statusBorder = "border-rose-500/30";
    progressBg = "bg-gradient-to-r from-amber-400 to-rose-500";
    icon = <AlertTriangle className="w-5 h-5 text-rose-400 animate-pulse" />;
  } else if (totalCost === budgetLimit) {
    status = "On Budget";
    statusColor = "text-amber-400";
    statusBg = "bg-amber-500/10";
    statusBorder = "border-amber-500/30";
    progressBg = "bg-gradient-to-r from-teal-400 to-amber-500";
    icon = <AlertCircle className="w-5 h-5 text-amber-400" />;
  }

  const percentUsed = Math.min(100, (totalCost / budgetLimit) * 100);

  // Generate dynamic, realistic budget tips
  const getBudgetTips = () => {
    const tips: string[] = [];
    if (totalCost > budgetLimit) {
      tips.push("Consider clicking 'Smart Substitutions' to swap expensive ingredients for cheaper alternatives.");
      tips.push("Cross off pantry ingredients you already have in stock to reduce your active grocery bill.");
      tips.push("Buy store-brand or generic labels to save up to 25% on grains, spices, and dairy.");
    } else {
      tips.push("Great work! You are within your budget limit for this meal.");
      tips.push("Toggling items off as purchased updates your shopping cost breakdown in real-time.");
    }
    return tips;
  };

  return (
    <div className="glass-panel p-5 flex flex-col gap-4">
      {/* Header Status */}
      <div className={`flex items-center justify-between p-3 rounded-xl border ${statusBg} ${statusBorder}`}>
        <div className="flex items-center gap-2">
          {icon}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              BUDGET FEASIBILITY
            </h4>
            <span className={`text-sm font-bold ${statusColor}`}>{status}</span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-gray-500 block">TOTAL ESTIMATED</span>
          <span className="text-sm font-bold font-mono text-white">
            ${totalCost.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Progress slider bar */}
      <div>
        <div className="flex justify-between text-[11px] text-gray-400 mb-1 font-semibold">
          <span>Spent: ${spentCost.toFixed(2)}</span>
          <span>{percentUsed.toFixed(0)}% of ${budgetLimit} limit</span>
        </div>
        <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/5">
          <div
            className={`h-full rounded-full transition-all duration-500 ${progressBg}`}
            style={{ width: `${percentUsed}%` }}
          />
        </div>
      </div>

      {/* Dynamic Suggestions list */}
      <div className="border-t border-gray-800 pt-3">
        <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
          Cost-Saving Tips
        </h4>
        <ul className="flex flex-col gap-2 pl-0 m-0 list-none">
          {getBudgetTips().map((tip, idx) => (
            <li
              key={idx}
              className="text-[11px] text-gray-400 bg-white/2 border border-gray-800/60 p-2.5 rounded-lg flex items-start gap-2"
            >
              <DollarSign className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
