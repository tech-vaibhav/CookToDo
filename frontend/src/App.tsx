import { useState, useEffect } from "react";
import { ChefHat, PlusCircle, AlertCircle } from "lucide-react";
import { api, type MealGenerateRequest, type MealResponse } from "./api/client";
import { ApiSettings } from "./components/ApiSettings";
import { PlanHistory } from "./components/PlanHistory";
import { DayInputForm } from "./components/DayInputForm";
import { MealPlanCards } from "./components/MealPlanCards";
import { GroceryList } from "./components/GroceryList";
import { BudgetWidget } from "./components/BudgetWidget";
import { ActiveTimer } from "./components/ActiveTimer";

function App() {
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem("cooktodo_gemini_key") || "";
  });
  const [plansHistory, setPlansHistory] = useState<MealResponse[]>([]);
  const [activePlan, setActivePlan] = useState<MealResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubstitutionsLoading, setIsSubstitutionsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTimer, setActiveTimer] = useState<{ minutes: number; label: string } | null>(null);
  const [hasDbConnection, setHasDbConnection] = useState<boolean>(false);

  // Load saved history on startup
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const history = await api.getMeals();
      setPlansHistory(history);
      setHasDbConnection(true);
      // Auto-load most recent meal
      if (history.length > 0 && !activePlan) {
        setActivePlan(history[0]);
      }
    } catch (err) {
      console.warn("DB offline or issues loading saved meals:", err);
      setHasDbConnection(false);
    }
  };

  const handleGeneratePlan = async (inputs: MealGenerateRequest) => {
    setIsLoading(true);
    setError(null);
    let createdMeal: MealResponse | null = null;
    
    try {
      // Stage 1: Generate Meal Recipe & Groceries
      createdMeal = await api.generateMeal(inputs, apiKey);
      setActivePlan(createdMeal);
      setIsLoading(false); // Stop recipe generator loader
      
      // Update history list with the newly created meal
      await loadHistory();

      // Stage 2: Automatically generate substitutions in the background
      if (createdMeal && createdMeal.id) {
        setIsSubstitutionsLoading(true);
        const mealWithSubs = await api.generateSubstitutions(createdMeal.id, apiKey);
        setActivePlan(mealWithSubs);
      }
    } catch (err: any) {
      setError(err.message || "Failed to generate meal plan. Please check your API key.");
      setIsLoading(false);
    } finally {
      setIsSubstitutionsLoading(false);
    }
  };

  const handleSelectPlan = (meal: MealResponse) => {
    setActivePlan(meal);
    setError(null);
  };

  const handleToggleGrocery = async (index: number) => {
    if (!activePlan || !activePlan.id) return;

    const updatedList = activePlan.grocery_list.map((item, idx) => {
      if (idx === index) {
        return { ...item, purchased: !item.purchased };
      }
      return item;
    });

    const updatedMeal = { ...activePlan, grocery_list: updatedList };
    setActivePlan(updatedMeal);

    try {
      const synced = await api.updateGrocery(activePlan.id, updatedList);
      setActivePlan(synced);
    } catch (err) {
      console.error("Failed to sync grocery check off:", err);
      setActivePlan(activePlan);
    }
  };

  const handleToggleInstruction = async (index: number) => {
    if (!activePlan || !activePlan.id) return;

    const updatedSteps = activePlan.instructions.map((step, idx) => {
      if (idx === index) {
        return { ...step, completed: !step.completed };
      }
      return step;
    });

    const updatedMeal = { ...activePlan, instructions: updatedSteps };
    setActivePlan(updatedMeal);

    try {
      const synced = await api.updateInstructions(activePlan.id, updatedSteps);
      setActivePlan(synced);
    } catch (err) {
      console.error("Failed to sync instruction check off:", err);
      setActivePlan(activePlan);
    }
  };

  const handleStartTimer = (minutes: number, label: string) => {
    setActiveTimer({ minutes, label });
  };

  const handleNewPlan = () => {
    setActivePlan(null);
    setError(null);
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col font-sans">
      {/* Header Navigation */}
      <header className="glass-panel mx-6 mt-6 p-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-tr from-teal-500 to-indigo-500 rounded-xl shadow-lg shadow-teal-500/20">
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide flex items-center gap-1.5 m-0 title-glow">
              CookToDo
              <span className="text-[10px] bg-purple-500/20 text-purple-400 font-semibold px-2 py-0.5 rounded-full border border-purple-500/30">
                MEAL FLOW
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 m-0">
              AI-Micro meal planner, grocery tracker, and kitchen checklists
            </p>
          </div>
        </div>

        {activePlan && (
          <button onClick={handleNewPlan} className="btn-secondary text-xs flex items-center gap-1.5">
            <PlusCircle className="w-4 h-4" /> Plan Another Meal
          </button>
        )}
      </header>

      {/* Main Dashboard Layout */}
      <main className="dashboard-grid flex-1">
        {/* Left Column: Config and History */}
        <section className="flex flex-col gap-4 overflow-y-auto pr-1">
          <ApiSettings
            apiKey={apiKey}
            setApiKey={setApiKey}
            hasDbConnection={hasDbConnection}
          />
          
          <DayInputForm
            onSubmit={handleGeneratePlan}
            isLoading={isLoading}
            apiKeyMissing={!apiKey}
          />

          <PlanHistory
            plans={plansHistory}
            onSelectPlan={handleSelectPlan}
            activePlanId={activePlan?.id}
          />
        </section>

        {/* Right Column: Recipe details */}
        <section className="main-content">
          {error && (
            <div className="bg-rose-950/30 border border-rose-500/30 text-rose-300 p-4 rounded-xl flex items-center gap-3 text-xs">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isLoading ? (
            <div className="glass-panel flex-1 flex flex-col items-center justify-center min-h-[500px]">
              <div className="relative w-16 h-16 mb-4">
                <div className="absolute inset-0 rounded-full border-4 border-teal-500/25" />
                <div className="absolute inset-0 rounded-full border-4 border-t-teal-400 animate-spin" />
              </div>
              <h3 className="text-sm font-semibold tracking-wide text-gray-200">
                COOKING UP YOUR MEAL PLAN
              </h3>
              <p className="text-xs text-gray-400 mt-2 max-w-[280px] text-center leading-relaxed">
                Consulting the AI Chef to design custom recipes, budget shopping costs, and scale ingredients...
              </p>
            </div>
          ) : activePlan ? (
            <div className="flex flex-col gap-5">
              {/* Row 1: Budget and Grocery Shopping List */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
                <div className="md:col-span-2">
                  <BudgetWidget
                    budgetLimit={activePlan.budget}
                    groceryList={activePlan.grocery_list}
                  />
                </div>
                <div className="md:col-span-3">
                  <GroceryList
                    groceryList={activePlan.grocery_list}
                    substitutions={activePlan.substitutions}
                    onToggleItem={handleToggleGrocery}
                    isSubstitutionsLoading={isSubstitutionsLoading}
                  />
                </div>
              </div>

              {/* Row 2: Recipe Directions */}
              <div className="grid grid-cols-1 gap-5">
                <MealPlanCards
                  recipeName={activePlan.recipe_name}
                  prepTimeMins={activePlan.prep_time_mins}
                  cookTimeMins={activePlan.cook_time_mins}
                  instructions={activePlan.instructions}
                  onToggleInstruction={handleToggleInstruction}
                  onStartTimer={handleStartTimer}
                />
              </div>
            </div>
          ) : (
            <div className="glass-panel flex-1 flex flex-col items-center justify-center min-h-[500px] border-dashed border-white/10 bg-white/[0.01]">
              <div className="p-4 bg-white/5 border border-white/5 rounded-2xl mb-4">
                <ChefHat className="w-10 h-10 text-teal-400/60" />
              </div>
              <h2 className="text-lg font-bold text-white tracking-wide">
                Welcome to CookToDo
              </h2>
              <p className="text-xs text-gray-400 max-w-[320px] text-center mt-2 leading-relaxed">
                Configure your meal parameters (Breakfast/Lunch/Dinner + Veg/Non-Veg), set your target budget, and hit **Generate Meal Recipe** to start!
              </p>
            </div>
          )}
        </section>
      </main>

      {/* Floating Kitchen Active Timer */}
      {activeTimer && (
        <ActiveTimer
          durationMins={activeTimer.minutes}
          label={activeTimer.label}
          onClose={() => setActiveTimer(null)}
        />
      )}
    </div>
  );
}

export default App;
