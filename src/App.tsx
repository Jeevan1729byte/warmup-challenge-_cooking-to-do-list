import { useState, useEffect } from "react";
import { MealPlan, UserContext } from "./types";
import MealPlannerForm from "./components/MealPlannerForm";
import MealPlanDisplay from "./components/MealPlanDisplay";
import { 
  ChefHat, 
  Sparkles, 
  AlertCircle, 
  Utensils, 
  HelpCircle,
  Clock,
  Heart
} from "lucide-react";

export default function App() {
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingPhraseIndex, setLoadingPhraseIndex] = useState(0);

  // Rotating gourmet loading messages
  const loadingPhrases = [
    "Reading your busy day's schedule...",
    "Selecting low-cleanup, fast recipes...",
    "Formulating matching Breakfast, Lunch, and Dinner ideas...",
    "Estimating retail ingredient costs in USD...",
    "Organizing step-by-step cooking checklists...",
    "Compiling substitution lists & allergy-safe options...",
    "Running rigorous budget feasibility checks...",
    "Plating your digital culinary workspace..."
  ];

  // Rotate phrases when loading is active
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingPhraseIndex((prev) => (prev + 1) % loadingPhrases.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Load existing plan from local storage on startup
  useEffect(() => {
    try {
      const stored = localStorage.getItem("cooking_to_do_meal_plan");
      if (stored) {
        setPlan(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Failed to load cached meal plan from local storage:", err);
    }
  }, []);

  // Save plan to local storage on change
  const savePlan = (newPlan: MealPlan | null) => {
    setPlan(newPlan);
    if (newPlan) {
      localStorage.setItem("cooking_to_do_meal_plan", JSON.stringify(newPlan));
    } else {
      localStorage.removeItem("cooking_to_do_meal_plan");
    }
  };

  const handleGeneratePlan = async (context: UserContext) => {
    setIsLoading(true);
    setError(null);
    setLoadingPhraseIndex(0);

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(context)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || "Failed to generate plan");
      }

      savePlan(data);
    } catch (err: any) {
      console.error("Generate plan request failed:", err);
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    savePlan(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50/80 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900" id="main-applet-root">
      {/* Header Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={handleReset}>
            <div className="bg-indigo-600 text-white p-2.5 rounded-xl flex items-center justify-center shadow-sm">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <span className="block font-bold text-slate-900 text-sm tracking-tight font-sans">
                Cooking To-Do List
              </span>
              <span className="block text-[10px] text-indigo-600 font-bold tracking-wider">
                AETHER INTEGRATED MEAL ENGINE
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-250/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Optimization Engine Syncing
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
        
        {/* Error alert banner */}
        {error && (
          <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-start gap-3 shadow-3xs" id="api-error-alert">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 text-xs">
              <span className="font-bold block">Generation Issue Detected</span>
              <span className="block mt-1 leading-relaxed">{error}</span>
              {error.includes("Secrets") && (
                <div className="mt-2 text-slate-500 bg-white/80 p-2.5 rounded-lg border border-slate-250/30 leading-relaxed font-mono">
                  To solve: Open the <strong className="text-slate-800">Settings</strong> menu in the upper corner, select <strong className="text-slate-800">Secrets</strong>, and insert your <strong className="text-slate-800">GEMINI_API_KEY</strong>.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Loading overlay panel */}
        {isLoading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-lg space-y-6 max-w-lg mx-auto mt-12 animate-pulse-once">
            <div className="relative w-24 h-24 mx-auto">
              {/* Outer spinning ring */}
              <div className="absolute inset-0 border-4 border-indigo-600/10 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-t-indigo-600 rounded-full animate-spin"></div>
              {/* Center Icon */}
              <div className="absolute inset-2 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-700">
                <Utensils className="w-8 h-8 animate-bounce" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Drafting Daily Culinary Sequences</h2>
              <p className="text-xs text-slate-500 italic max-w-xs mx-auto">
                "{loadingPhrases[loadingPhraseIndex]}"
              </p>
            </div>

            <div className="text-[10px] text-slate-400 font-mono pt-4 border-t border-slate-100 flex justify-center gap-4">
              <span>MODEL: gemini-3.5-flash</span>
              <span>•</span>
              <span>STABILITY RUNTIME: PASS</span>
            </div>
          </div>
        ) : (
          /* Main Workflow Logic */
          <div className="space-y-8 animate-fade-in">
            {!plan ? (
              <>
                {/* Hero introduction section */}
                <div className="text-center max-w-xl mx-auto space-y-3 mb-4">
                  <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight font-sans">
                    Personalized Cooking Planner <span className="text-indigo-600">&</span> To-Do List
                  </h1>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
                    Design custom step-by-step cooking steps, interactive shoppers, smart alternatives, and feasibility checks calibrated precisely to your energy level and daily budget.
                  </p>
                </div>

                <MealPlannerForm onSubmit={handleGeneratePlan} isLoading={isLoading} />
              </>
            ) : (
              <MealPlanDisplay plan={plan} onReset={handleReset} />
            )}
          </div>
        )}
      </main>

      {/* Footer bar */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-[10px] text-slate-400 font-medium">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>Powering culinary excellence with Google Gemini API</span>
          </div>
          <div>
            <span>PromptWars Challenge Client • built with React & Express</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
