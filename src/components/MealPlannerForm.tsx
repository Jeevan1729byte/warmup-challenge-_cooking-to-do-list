import React, { useState } from "react";
import { UserContext } from "../types";
import { PRESETS, Preset } from "../presets";
import { 
  Briefcase, 
  Users, 
  HeartPulse, 
  Sun, 
  ArrowRight, 
  Plus, 
  X, 
  AlertCircle, 
  DollarSign, 
  Activity, 
  Smile, 
  Clock, 
  Sparkles,
  ShoppingBag
} from "lucide-react";

interface MealPlannerFormProps {
  onSubmit: (context: UserContext) => void;
  isLoading: boolean;
}

export default function MealPlannerForm({ onSubmit, isLoading }: MealPlannerFormProps) {
  const [dayType, setDayType] = useState("Hectic workday with meetings and an evening gym workout");
  const [energyLevel, setEnergyLevel] = useState<'low' | 'medium' | 'high'>("medium");
  const [dietaryPreference, setDietaryPreference] = useState("None");
  const [budgetLimit, setBudgetLimit] = useState<number>(20);
  const [peopleCount, setPeopleCount] = useState<number>(2);
  const [pantryInput, setPantryInput] = useState("");
  const [pantryItems, setPantryItems] = useState<string[]>(["Olive oil", "Salt", "Pepper", "Garlic"]);
  const [additionalDetails, setAdditionalDetails] = useState("");

  const dietOptions = [
    "None",
    "Vegetarian",
    "Vegan",
    "Gluten-Free",
    "Keto",
    "High-Protein",
    "Dairy-Free",
    "Low-Carb"
  ];

  const loadPreset = (preset: Preset) => {
    setDayType(preset.context.dayType);
    setEnergyLevel(preset.context.energyLevel);
    setDietaryPreference(preset.context.dietaryPreference);
    setBudgetLimit(preset.context.budgetLimit);
    setPeopleCount(preset.context.peopleCount);
    setPantryItems(preset.context.pantryItems);
    setAdditionalDetails(preset.context.additionalDetails);
  };

  const addPantryItem = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const item = pantryInput.trim();
    if (item && !pantryItems.some(i => i.toLowerCase() === item.toLowerCase())) {
      setPantryItems([...pantryItems, item]);
      setPantryInput("");
    }
  };

  const removePantryItem = (index: number) => {
    setPantryItems(pantryItems.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      dayType,
      energyLevel,
      dietaryPreference,
      budgetLimit,
      peopleCount,
      pantryItems,
      additionalDetails
    });
  };

  // Helper to resolve preset icon
  const getPresetIcon = (iconName: string) => {
    switch (iconName) {
      case "Briefcase": return <Briefcase className="w-5 h-5" />;
      case "Users": return <Users className="w-5 h-5" />;
      case "HeartPulse": return <HeartPulse className="w-5 h-5" />;
      case "Sun": return <Sun className="w-5 h-5" />;
      default: return <ShoppingBag className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-8" id="meal-planner-form-container">
      {/* Quick Select Presets Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <div className="bg-indigo-50 text-indigo-700 p-1.5 rounded-lg">
            <Sparkles className="w-4 h-4 text-indigo-650" />
          </div>
          <h2 className="text-md font-bold text-slate-800 font-sans tracking-tight">
            Select a Hackathon Challenge Preset
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => loadPreset(preset)}
              type="button"
              className="group flex gap-4 text-left p-4 rounded-xl border border-slate-200 hover:border-indigo-500/50 hover:bg-indigo-50/30 active:bg-indigo-100/20 transition-all cursor-pointer"
              id={`preset-btn-${preset.id}`}
            >
              <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-lg bg-slate-50 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-700 transition-colors">
                {getPresetIcon(preset.icon)}
              </div>
              <div className="flex-1 min-w-0">
                <span className="block font-semibold text-sm text-slate-900 group-hover:text-indigo-950 transition-colors">
                  {preset.title}
                </span>
                <span className="block text-xs text-slate-500 mt-1 line-clamp-2">
                  {preset.description}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Context Customizer Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 font-sans tracking-tight mb-1">
            Customize Meal Context
          </h2>
          <p className="text-xs text-slate-500">
            Tell the AI Chef exactly how your day looks so it can calibrate difficulty, steps, and budget.
          </p>
        </div>

        {/* Day Type Description */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Describe Your Day Schedule
          </label>
          <textarea
            value={dayType}
            onChange={(e) => setDayType(e.target.value)}
            required
            rows={2}
            placeholder="E.g., I have a double work meeting from 12-2, pick up kid at 4, and collapse by 8 PM."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-indigo-650 focus:outline-hidden focus:ring-1 focus:ring-indigo-600/30 transition-all font-sans bg-slate-50/10"
            id="input-day-type font-sans"
          />
        </div>

        {/* Energy Scale & People Count */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Energy Rating */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Available Energy & Focus
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["low", "medium", "high"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setEnergyLevel(lvl)}
                  style={{ textTransform: 'capitalize' }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                    energyLevel === lvl
                      ? "border-indigo-650 bg-indigo-50 text-indigo-900 font-semibold shadow-xs"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                  id={`energy-level-${lvl}`}
                >
                  <Activity className={`w-4 h-4 mb-1 ${energyLevel === lvl ? "text-indigo-600" : "text-slate-400"}`} />
                  {lvl === 'low' && 'Quick (10-15m)'}
                  {lvl === 'medium' && 'Casual (25-35m)'}
                  {lvl === 'high' && 'Deliberate (45m+)'}
                </button>
              ))}
            </div>
          </div>

          {/* People Count */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Serving For (People)
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPeopleCount(Math.max(1, peopleCount - 1))}
                className="w-11 h-11 flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 active:bg-slate-100 text-lg font-bold select-none cursor-pointer"
              >
                -
              </button>
              <div className="flex-1 text-center py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm font-semibold text-slate-800">
                {peopleCount} {peopleCount === 1 ? "Person" : "People"}
              </div>
              <button
                type="button"
                onClick={() => setPeopleCount(peopleCount + 1)}
                className="w-11 h-11 flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 active:bg-slate-100 text-lg font-bold select-none cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Dietary Preferences & Budget Constraint */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Dietary Pref */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Dietary preference
            </label>
            <select
              value={dietaryPreference}
              onChange={(e) => setDietaryPreference(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-650 focus:outline-hidden focus:ring-1 focus:ring-indigo-600/30 bg-slate-50/20"
              id="select-dietary-pref"
            >
              {dietOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Budget Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Max Budget Target
              </label>
              <div className="flex items-center text-sm font-mono font-bold text-indigo-700">
                <DollarSign className="w-3.5 h-3.5 inline" /> {budgetLimit}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={5}
                max={150}
                step={5}
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(Number(e.target.value))}
                className="w-full accent-indigo-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
              <input
                type="number"
                min={5}
                max={500}
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(Math.max(1, Number(e.target.value)))}
                className="w-20 rounded-xl border border-slate-200 px-2 py-1 text-center text-xs font-mono font-bold text-slate-850"
              />
            </div>
            <p className="text-[10px] text-slate-405">
              Covers full day ingredients (Breakfast, Lunch, Dinner combined for {peopleCount} {peopleCount === 1 ? 'person' : 'people'}).
            </p>
          </div>
        </div>

        {/* Pantry Items */}
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Staples already in your pantry (Saves money!)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={pantryInput}
              onChange={(e) => setPantryInput(e.target.value)}
              placeholder="E.g., Butter, Rice, Red pepper flakes"
              onKeyDown={(e) => e.key === 'Enter' && addPantryItem(e)}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-indigo-600 focus:outline-hidden bg-slate-50/10"
              id="input-pantry-staples"
            />
            <button
              type="button"
              onClick={() => addPantryItem()}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 active:bg-slate-200/50 text-slate-700 rounded-xl text-sm font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>

          {/* Pantry Chips container */}
          {pantryItems.length > 0 ? (
            <div className="flex flex-wrap gap-2 mt-2">
              {pantryItems.map((item, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-755 rounded-full text-xs font-semibold border border-slate-200/40"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => removePantryItem(index)}
                    className="text-slate-400 hover:text-slate-600 ml-1 p-0.5 rounded-full hover:bg-slate-200 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-405 italic">No staples listed. List items like oil, salt, garlic to assist budget estimations.</p>
          )}
        </div>

        {/* Special culinary hacks or requests */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Alternative Needs & Allergen Substitutions (Optional)
          </label>
          <input
            type="text"
            value={additionalDetails}
            onChange={(e) => setAdditionalDetails(e.target.value)}
            placeholder="E.g., Gluten-free bread, replace peanuts with seeds, want low sodium, etc."
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-600 focus:outline-hidden"
            id="input-special-needs"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-slate-350 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl py-3.5 px-6 shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all hover:shadow-md"
          id="btn-generate-cooking-plan"
        >
          {isLoading ? (
            <>
              <Clock className="w-4 h-4 animate-spin" />
              <span>Analyzing Budget & Creating Your Cooking To-To...</span>
            </>
          ) : (
            <>
              <span>Generate Personal Cooking To-Do List</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
