import React, { useState, useEffect } from "react";
import { MealPlan, GroceryItem, Substitution } from "../types";
import { 
  CheckSquare, 
  Square, 
  Plus, 
  Trash2, 
  RotateCcw, 
  ShoppingBag, 
  ChevronRight, 
  Sparkles, 
  FileText, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  DollarSign, 
  Clock, 
  UtensilsCrossed, 
  Scale, 
  BookOpen
} from "lucide-react";

interface MealPlanDisplayProps {
  plan: MealPlan;
  onReset: () => void;
}

export default function MealPlanDisplay({ plan, onReset }: MealPlanDisplayProps) {
  const [activeTab, setActiveTab] = useState<'cooking' | 'grocery' | 'substitutions' | 'budget'>('cooking');
  const [activeMeal, setActiveMeal] = useState<'breakfast' | 'lunch' | 'dinner'>('breakfast');

  // Interactive to-do lists states
  const [cookingChecked, setCookingChecked] = useState<Record<string, boolean>>({});
  
  // Grocery list state: initialized from the generated plan.
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);
  const [newGroceryName, setNewGroceryName] = useState("");
  const [newGroceryCategory, setNewGroceryCategory] = useState("Pantry");
  const [newGroceryAmount, setNewGroceryAmount] = useState("1 item");

  // Initialize consolidated grocery items once
  useEffect(() => {
    const items: GroceryItem[] = [];
    
    // Helper to add ingredients and group them cleanly
    const addIngredientsFromMeal = (mealIngredients: any[], mealName: 'Breakfast' | 'Lunch' | 'Dinner') => {
      mealIngredients.forEach((ing, index) => {
        // Guess category based on popular terms
        let category = "Pantry";
        const nameLower = ing.name.toLowerCase();
        if (["spinach", "lettuce", "onion", "garlic", "lemon", "lime", "tomato", "potato", "carrot", "pepper", "basil", "parsley", "cucumber", "herbs", "avocado", "apple", "banana", "berry", "ginger"].some(t => nameLower.includes(t))) {
          category = "Produce";
        } else if (["chicken", "beef", "pork", "turkey", "fish", "salmon", "tuna", "shrimp", "steak", "meat", "bacon"].some(t => nameLower.includes(t))) {
          category = "Meat & Seafood";
        } else if (["milk", "cheese", "yogurt", "butter", "egg", "cream", "parmesan"].some(t => nameLower.includes(t))) {
          category = "Dairy & Fridge";
        } else if (["oil", "vinegar", "rice", "flour", "sugar", "soy", "sauce", "honey", "spices", "pasta", "bean", "canned"].some(t => nameLower.includes(t))) {
          category = "Pantry & Spices";
        } else if (["bread", "tortilla", "wrap", "bun"].some(t => nameLower.includes(t))) {
          category = "Bakery";
        }

        items.push({
          id: `${mealName}-${index}-${ing.name.replace(/\s+/g, '-')}`,
          name: ing.name,
          amount: ing.amount,
          category,
          checked: false,
          mealName
        });
      });
    };

    addIngredientsFromMeal(plan.breakfast.ingredients, 'Breakfast');
    addIngredientsFromMeal(plan.lunch.ingredients, 'Lunch');
    addIngredientsFromMeal(plan.dinner.ingredients, 'Dinner');

    setGroceryItems(items);
    setCookingChecked({});
  }, [plan]);

  // Handle cooking to-do clicks
  const toggleCookingStep = (mealKey: string, stepIndex: number) => {
    const key = `${mealKey}-${stepIndex}`;
    setCookingChecked(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Get progress statistics for active meal checklist
  const getMealProgress = (mealKey: 'breakfast' | 'lunch' | 'dinner') => {
    const meal = plan[mealKey];
    const totalSteps = meal.instructions.length;
    let completedSteps = 0;
    
    meal.instructions.forEach((_, idx) => {
      if (cookingChecked[`${mealKey}-${idx}`]) {
        completedSteps++;
      }
    });

    const percent = totalSteps ? Math.round((completedSteps / totalSteps) * 100) : 0;
    return { completedSteps, totalSteps, percent };
  };

  // Grocery Item Toggles
  const toggleGroceryItem = (id: string) => {
    setGroceryItems(prev =>
      prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item)
    );
  };

  // Add custom element to shopping list
  const addCustomGrocery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroceryName.trim()) return;

    const newItem: GroceryItem = {
      id: `custom-${Date.now()}`,
      name: newGroceryName.trim(),
      amount: newGroceryAmount.trim() || '1 item',
      category: newGroceryCategory,
      checked: false,
      mealName: 'General'
    };

    setGroceryItems([...groceryItems, newItem]);
    setNewGroceryName("");
    setNewGroceryAmount("1 item");
  };

  // Remove custom grocery item
  const deleteGroceryItem = (id: string) => {
    setGroceryItems(prev => prev.filter(item => item.id !== id));
  };

  // Group grocery items by category
  const categories = Array.from(new Set(groceryItems.map(item => item.category)));

  // Resolve meal display card object
  const getMealObj = (key: 'breakfast' | 'lunch' | 'dinner') => plan[key];

  // Render cost indicator color
  const getCostColorClass = (status: 'under' | 'on-budget' | 'over') => {
    if (status === 'under') return "text-emerald-700 bg-emerald-50 border-emerald-200/60";
    if (status === 'on-budget') return "text-amber-700 bg-amber-50 border-amber-250/60";
    return "text-rose-700 bg-rose-50 border-rose-250/60";
  };

  return (
    <div className="space-y-6" id="meal-plan-workspace">
      {/* Overview Cards & Budget Feasibility Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs uppercase tracking-wider font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
              Day Plan Generated
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight leading-6">
            Your Culinary Workspace & To-Do List
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-xl">
            A calibrated menu structured with sequential tasks, automated grocery divisions, budget checkups, and smart substitutions.
          </p>
        </div>

        <div className="flex gap-3 shrink-0">
          <button
            onClick={onReset}
            className="px-4 py-2 text-slate-600 hover:text-slate-800 border border-slate-200 hover:bg-slate-50 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Plan New Day
          </button>
        </div>
      </div>

      {/* Main Grid Navigation */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Navigation buttons */}
        <div className="w-full lg:w-60 shrink-0 space-y-1">
          <button
            onClick={() => setActiveTab('cooking')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
              activeTab === 'cooking'
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <UtensilsCrossed className="w-4 h-4" />
              <span>🍳 Cooking To-Do List</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </button>

          <button
            onClick={() => setActiveTab('grocery')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
              activeTab === 'grocery'
                ? "bg-indigo-600 text-white shadow-xs animate-pulse-once"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4" />
              <span>🛒 Grocery Shopping List</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </button>

          <button
            onClick={() => setActiveTab('substitutions')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
              activeTab === 'substitutions'
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Scale className="w-4 h-4" />
              <span>🔄 Alternative substitutes</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </button>

          <button
            onClick={() => setActiveTab('budget')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
              activeTab === 'budget'
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <DollarSign className="w-4 h-4" />
              <span>📊 Budget Feasibility</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </button>

          {/* Quick budget widget in sidebar */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mt-8 hidden lg:block">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Budget Quickview</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-mono font-bold tracking-tight text-slate-800">${plan.budget.totalEstimated.toFixed(2)}</span>
              <span className="text-xs text-slate-500">of ${plan.budget.totalTarget} max</span>
            </div>
            
            <div className={`mt-2.5 text-[11px] font-semibold border rounded-lg px-2 py-1 text-center capitalize ${getCostColorClass(plan.budget.status)}`}>
              {plan.budget.status === 'under' && "✅ Budget Feasible"}
              {plan.budget.status === 'on-budget' && "⚠️ On strict target"}
              {plan.budget.status === 'over' && "❌ Over Target Budget"}
            </div>
          </div>
        </div>

        {/* Dashboard Workspace */}
        <div className="flex-1 min-w-0 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          
          {/* TAB 1: COOKING TO-DO LISTS */}
          {activeTab === 'cooking' && (
            <div className="space-y-6 animate-fade-in" id="dashboard-cooking">
              {/* Meal Selection Tabs */}
              <div className="flex border-b border-slate-150">
                {(['breakfast', 'lunch', 'dinner'] as const).map((mealKey) => {
                  const meal = getMealObj(mealKey);
                  const active = activeMeal === mealKey;
                  const stats = getMealProgress(mealKey);
                  return (
                    <button
                      key={mealKey}
                      onClick={() => setActiveMeal(mealKey)}
                      className={`flex-1 py-3 text-center border-b-2 text-xs font-bold transition-all cursor-pointer capitalize ${
                        active 
                          ? "border-indigo-600 text-indigo-805 font-extrabold focus:outline-hidden"
                          : "border-transparent text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2">
                        <span>{mealKey}</span>
                        {stats.percent > 0 && (
                          <span className="text-[9px] bg-indigo-50 text-indigo-705 px-1.5 py-0.5 rounded-full font-mono">
                            {stats.percent}%
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Meal info head */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-850">
                    {getMealObj(activeMeal).name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 italic">
                    "{getMealObj(activeMeal).description}"
                  </p>
                </div>

                <div className="flex gap-4 shrink-0 text-slate-600">
                  <div className="flex items-center gap-1 text-xs">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      Prep: <span className="font-semibold text-slate-800">{getMealObj(activeMeal).prepTimeMinutes}m</span> | 
                      Cook: <span className="font-semibold text-slate-800">{getMealObj(activeMeal).cookTimeMinutes}m</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs border-l border-slate-200 pl-4">
                    <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-800">
                      Cost: ${getMealObj(activeMeal).estimatedCost.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Cooking Steps Check list - The To-Do list */}
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-700">Cooking steps checklist ({getMealProgress(activeMeal).completedSteps} of {getMealProgress(activeMeal).totalSteps} done)</span>
                  <div className="w-32 bg-slate-200 rounded-full h-1.5">
                    <div 
                      className="bg-indigo-600 h-1.5 rounded-full transition-all duration-350" 
                      style={{ width: `${getMealProgress(activeMeal).percent}%` }}
                    />
                  </div>
                </div>

                {/* Checklist implementation */}
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                  {getMealObj(activeMeal).instructions.map((step, idx) => {
                    const isChecked = cookingChecked[`${activeMeal}-${idx}`];
                    return (
                      <div 
                        key={idx} 
                        onClick={() => toggleCookingStep(activeMeal, idx)}
                        className={`flex gap-3 p-4 text-left hover:bg-slate-50 cursor-pointer transition-colors ${
                          isChecked ? "bg-indigo-50/10" : ""
                        }`}
                      >
                        <div className="shrink-0 mt-0.5 text-slate-500">
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-indigo-600" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-300 hover:text-slate-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className={`block text-xs leading-relaxed ${
                            isChecked ? "line-through text-slate-400" : "text-slate-800"
                          }`}>
                            {step.text}
                          </span>
                        </div>
                        {step.durationMinutes && (
                          <span className="text-[10px] font-mono shrink-0 self-start mt-0.5 bg-indigo-50 text-indigo-705 px-1.5 py-0.5 rounded-lg border border-indigo-100">
                            ⏱️ {step.durationMinutes} min
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {getMealProgress(activeMeal).percent === 100 && (
                  <div className="bg-emerald-50 text-emerald-800 border border-emerald-200/80 rounded-xl p-4 flex gap-3 items-center justify-center animate-bounce-once">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    <div>
                      <span className="font-bold block text-xs">Cooking Goal Achieved!</span>
                      <span className="text-[11px] block mt-0.5 text-emerald-700">You prepared {getMealObj(activeMeal).name} successfully. Bon appétit! 🍽️</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Meal Ingredient checklist summary */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Ingredients needed for this meal
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {getMealObj(activeMeal).ingredients.map((ing, k) => (
                    <div key={k} className="flex justify-between items-center p-2.5 rounded-xl border border-slate-150 bg-slate-50 text-xs shadow-3xs">
                      <span className="font-semibold text-slate-800 truncate max-w-[120px] sm:max-w-none">{ing.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-[11px] font-medium bg-slate-200/50 px-1.5 py-0.5 rounded-md">{ing.amount}</span>
                        <span className="font-bold text-slate-700 font-mono text-[11px]">${ing.estimatedCost.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GROCERY SHOPPING LIST */}
          {activeTab === 'grocery' && (
            <div className="space-y-6 animate-fade-in" id="dashboard-grocery">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Consolidated Shopping Grocery List
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  We compiled every ingredient across Breakfast, Lunch, and Dinner. Check them off as you purchase or fetch them.
                </p>
              </div>

              {/* Custom item quick adder */}
              <form onSubmit={addCustomGrocery} className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row gap-3">
                <input
                  type="text"
                  required
                  placeholder="E.g., Fresh Basil, Eggs, Chocolate Chips"
                  value={newGroceryName}
                  onChange={(e) => setNewGroceryName(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-600 bg-white"
                />
                
                <div className="flex gap-2">
                  <select
                    value={newGroceryCategory}
                    onChange={(e) => setNewGroceryCategory(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white text-slate-700"
                  >
                    <option value="Produce">Produce</option>
                    <option value="Meat & Seafood">Meat & Seafood</option>
                    <option value="Dairy & Fridge">Dairy & Fridge</option>
                    <option value="Pantry & Spices">Pantry & Spices</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Other">Other</option>
                  </select>

                  <input
                    type="text"
                    placeholder="1 bunch, 300g"
                    value={newGroceryAmount}
                    onChange={(e) => setNewGroceryAmount(e.target.value)}
                    className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-xs text-center focus:border-indigo-500 bg-white"
                  />

                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
              </form>

              {/* Categories list */}
              {groceryItems.length > 0 ? (
                <div className="space-y-6">
                  {categories.map((catKey) => {
                    const categorizedItems = groceryItems.filter(item => item.category === catKey);
                    if (categorizedItems.length === 0) return null;

                    return (
                      <div key={catKey} className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-1 flex items-center justify-between">
                          <span>{catKey}</span>
                          <span className="font-mono text-[9px] bg-slate-100 px-1.5 py-0.5 rounded-full">{categorizedItems.length} items</span>
                        </h4>

                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                          {categorizedItems.map((item) => (
                            <div 
                              key={item.id} 
                              className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition-colors"
                            >
                              <div 
                                onClick={() => toggleGroceryItem(item.id)}
                                className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                              >
                                <span className="text-slate-500">
                                  {item.checked ? (
                                    <CheckSquare className="w-4 h-4 text-indigo-650" />
                                  ) : (
                                    <Square className="w-4 h-4 text-slate-300" />
                                  )}
                                </span>
                                <span className={`text-xs font-semibold truncate ${
                                  item.checked ? "line-through text-slate-400" : "text-slate-800"
                                }`}>
                                  {item.name}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-4">
                                <span className="text-[10px] text-slate-500 font-mono bg-slate-100 px-2 py-0.5 rounded-md flex-shrink-0">
                                  {item.amount}
                                </span>
                                {item.mealName !== 'General' && (
                                  <span className="text-[9px] text-indigo-700 font-semibold bg-indigo-50 px-1.5 py-0.5 rounded-md flex-shrink-0">
                                    {item.mealName}
                                  </span>
                                )}
                                <button
                                  onClick={() => deleteGroceryItem(item.id)}
                                  className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                                  title="Delete item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-55" />
                  <span className="text-sm block">Your grocery checklist is empty. Add a custom ingredient first!</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CULINARY SUBSTITUTES */}
          {activeTab === 'substitutions' && (
            <div className="space-y-6 animate-fade-in" id="dashboard-subs">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Dynamic Ingredient Substitutions
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Don't have an ingredient or looking to trim costs? Use these smart chef-calibrated substitutions.
                </p>
              </div>

              {plan.substitutions && plan.substitutions.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plan.substitutions.map((sub, index) => (
                    <div key={index} className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-white flex flex-col justify-between">
                      {/* Sub Header */}
                      <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Original</span>
                          <span className="text-xs font-bold text-slate-800 line-through truncate max-w-[150px]">{sub.originalIngredient}</span>
                        </div>
                        <div className="bg-indigo-50 text-indigo-700 p-1.5 rounded-full shrink-0">
                          <Plus className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex flex-col text-right">
                          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Substitute</span>
                          <span className="text-xs font-bold text-indigo-750 truncate max-w-[150px]">{sub.alternative}</span>
                        </div>
                      </div>

                      {/* Info segment */}
                      <div className="p-4 space-y-3 flex-1">
                        <p className="text-xs leading-relaxed text-slate-600">
                          <span className="font-semibold text-slate-700">Reason:</span> {sub.reason}
                        </p>

                        {sub.budgetTip && (
                          <div className="bg-indigo-50/60 text-indigo-900 text-[11px] leading-relaxed p-2.5 rounded-lg border border-indigo-100/50 flex items-start gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                            <span><span className="font-semibold">Chef Tip:</span> {sub.budgetTip}</span>
                          </div>
                        )}
                      </div>

                      {/* Footer Cost Impact */}
                      <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-[10px]">
                        <span className="font-medium text-slate-400 uppercase">Cost impact</span>
                        <span className={`px-2 py-0.5 rounded-md font-bold uppercase ${
                          sub.costImpact === 'lower' 
                            ? "bg-emerald-50 text-emerald-800" 
                            : sub.costImpact === 'similar' 
                            ? "bg-indigo-50 text-indigo-750" 
                            : "bg-rose-50 text-rose-800"
                        }`}>
                          {sub.costImpact === 'lower' && "📈 Lower Cost"}
                          {sub.costImpact === 'similar' && "↔️ Similar Cost"}
                          {sub.costImpact === 'higher' && "📉 Higher Cost"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <TrendingDown className="w-8 h-8 mx-auto mb-2 opacity-55" />
                  <span className="text-sm block">No specific culinary substitutes generated for this simple list.</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: BUDGET FEASIBILITY */}
          {activeTab === 'budget' && (
            <div className="space-y-6 animate-fade-in" id="dashboard-budget">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Budget Feasibility Evaluation
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  How well does this meal plan stack up against your daily budget ceiling? Let's check.
                </p>
              </div>

              {/* Graphical Budget Meter */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 shadow-3xs text-center space-y-4">
                <div className="max-w-md mx-auto grid grid-cols-2 gap-4">
                  <div className="border border-slate-150 p-4 rounded-xl bg-white text-center">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold block">Your Target Budget</span>
                    <span className="text-2xl font-mono font-bold text-slate-800 mt-1 block">${plan.budget.totalTarget.toFixed(2)}</span>
                  </div>
                  <div className="border border-slate-150 p-4 rounded-xl bg-white text-center">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold block">AI Cooking Estimate</span>
                    <span className={`text-2xl font-mono font-bold mt-1 block ${
                      plan.budget.status === 'under' ? "text-emerald-700" : plan.budget.status === 'on-budget' ? "text-indigo-750" : "text-rose-700"
                    }`}>
                      ${plan.budget.totalEstimated.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Progress bar scale */}
                <div className="max-w-md mx-auto space-y-1">
                  <div className="w-full bg-slate-200 h-3.5 rounded-full overflow-hidden flex">
                    <div 
                      className={`h-full transition-all duration-350 ${
                        plan.budget.status === 'under' ? "bg-emerald-600" : plan.budget.status === 'on-budget' ? "bg-indigo-650" : "bg-rose-500"
                      }`}
                      style={{ width: `${Math.min(100, (plan.budget.totalEstimated / plan.budget.totalTarget) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-semibold text-slate-500 tracking-tight font-mono">
                    <span>$0.00</span>
                    <span>50%</span>
                    <span>100% (Budget Limit)</span>
                  </div>
                </div>

                {/* Status card feedback */}
                <div className={`mx-auto max-w-md border rounded-xl p-4 flex gap-3 text-left items-start ${getCostColorClass(plan.budget.status)}`}>
                  {plan.budget.status === 'under' && <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
                  {plan.budget.status === 'on-budget' && <AlertTriangle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />}
                  {plan.budget.status === 'over' && <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />}

                  <div>
                    <span className="font-bold block text-xs capitalize">
                      {plan.budget.status === 'under' && "Budget Safe & Compliant"}
                      {plan.budget.status === 'on-budget' && "On the Budget Tightrope"}
                      {plan.budget.status === 'over' && "Over Target Budget Limit"}
                    </span>
                    <p className="text-[11px] block text-slate-600 mt-1 leading-relaxed">
                      {plan.budget.feasibilitySummary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Meal Cost Breakdown Cards */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Estimated cost per meal</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(['breakfast', 'lunch', 'dinner'] as const).map((mealKey) => (
                    <div key={mealKey} className="border border-slate-205 p-4 rounded-xl bg-white text-center">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block capitalize">{mealKey}</span>
                      <span className="font-bold block text-xs text-slate-850 truncate mt-1">{plan[mealKey].name}</span>
                      <span className="text-sm font-mono font-bold text-slate-900 mt-2 block">${plan[mealKey].estimatedCost.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actionable Budget Tips / Meal hack ideas */}
              <div className="space-y-3 border-t border-slate-150 pt-5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <BookOpen className="w-4 h-4 text-indigo-650" /> Actionable Money-Saving Suggestions
                </h4>
                
                <ul className="space-y-3">
                  {plan.budget.moneySavingTips.map((tip, idx) => (
                    <li key={idx} className="flex gap-2.5 text-xs text-slate-650 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div className="text-indigo-700 mt-0.5 font-bold font-mono shrink-0">#{idx + 1}</div>
                      <div>{tip}</div>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
