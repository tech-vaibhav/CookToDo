import React from "react";
import { CheckSquare, Square, ShoppingCart, HelpCircle, ArrowRight, Loader } from "lucide-react";
import type { GroceryItem } from "../api/client";

interface GroceryListProps {
  groceryList: GroceryItem[];
  substitutions: Record<string, string[]>;
  onToggleItem: (index: number) => void;
  isSubstitutionsLoading?: boolean;
}

export const GroceryList: React.FC<GroceryListProps> = ({
  groceryList,
  substitutions,
  onToggleItem,
  isSubstitutionsLoading = false,
}) => {
  // Group grocery items by category
  const categories = groceryList.reduce<Record<string, { items: { item: GroceryItem; originalIndex: number }[] }>>(
    (acc, item, idx) => {
      const cat = item.category || "Other";
      if (!acc[cat]) {
        acc[cat] = { items: [] };
      }
      acc[cat].items.push({ item, originalIndex: idx });
      return acc;
    },
    {}
  );

  const hasSubstitutions = Object.keys(substitutions).length > 0;

  return (
    <div className="glass-panel p-5 flex flex-col h-full min-h-[350px] overflow-hidden">
      <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-3 flex-shrink-0">
        <ShoppingCart className="w-5 h-5 text-teal-400" />
        <h3 className="font-bold text-sm tracking-wide text-gray-200 uppercase">
          GROCERY SHOPPING LIST
        </h3>
      </div>

      <div className="overflow-y-auto flex-1 pr-1 flex flex-col gap-4">
        {groceryList.length === 0 ? (
          <div className="text-xs text-gray-500 text-center py-12">
            No grocery items yet. Generate a recipe to build your list.
          </div>
        ) : (
          Object.keys(categories).map((catName) => (
            <div key={catName} className="flex flex-col gap-1.5">
              <h4 className="text-xs font-bold text-teal-500/80 uppercase tracking-wider mb-1">
                {catName}
              </h4>
              <div className="flex flex-col gap-1">
                {categories[catName].items.map(({ item, originalIndex }) => (
                  <div
                    key={originalIndex}
                    onClick={() => onToggleItem(originalIndex)}
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                      item.purchased
                        ? "border-emerald-500/20 bg-emerald-500/2 opacity-70"
                        : "border-gray-800 bg-white/2 hover:border-gray-700"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {item.purchased ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-gray-500 flex-shrink-0" />
                      )}
                      <span className={`font-medium ${item.purchased ? "line-through text-gray-500" : "text-gray-200"}`}>
                        {item.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-gray-400 font-mono bg-white/5 px-1.5 py-0.5 rounded">
                        {item.required_qty}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-400 font-mono">
                        ${item.estimated_cost.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}

        {/* 💡 Substitutions Section */}
        <div className="mt-4 border-t border-gray-800 pt-4 flex-shrink-0">
          <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wide flex items-center gap-1.5 mb-2.5">
            <HelpCircle className="w-4 h-4" /> Smart Substitutions Swaps
          </h4>

          {isSubstitutionsLoading ? (
            <div className="flex items-center gap-2 text-xs text-purple-300 bg-purple-500/5 border border-purple-500/10 p-3 rounded-lg">
              <Loader className="w-4 h-4 animate-spin text-purple-400" />
              <span>Analyzing recipe and generating ingredient swaps...</span>
            </div>
          ) : hasSubstitutions ? (
            <div className="flex flex-col gap-2">
              {Object.entries(substitutions).map(([ingredient, swaps]) => (
                <div key={ingredient} className="glass-card p-2.5 text-xs bg-white/1 border border-gray-800/40">
                  <span className="font-semibold text-gray-300">{ingredient}</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {swaps.map((swap, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] text-gray-400 bg-white/5 border border-gray-800 px-2 py-0.5 rounded flex items-center gap-1"
                      >
                        <ArrowRight className="w-2.5 h-2.5 text-purple-400" />
                        {swap}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-[11px] text-gray-500 italic p-1">
              Select or generate a recipe to calculate smart ingredient substitutions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
