export interface Ingredient {
  name: string;
  amount: string;
  estimatedCost: number;
}

export interface CookingStep {
  text: string;
  durationMinutes?: number;
}

export interface Meal {
  name: string;
  description: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  estimatedCost: number;
  ingredients: Ingredient[];
  instructions: CookingStep[];
}

export interface Substitution {
  originalIngredient: string;
  alternative: string;
  reason: string;
  costImpact: 'lower' | 'similar' | 'higher';
  budgetTip?: string;
}

export interface BudgetBreakdown {
  totalTarget: number;
  totalEstimated: number;
  status: 'under' | 'on-budget' | 'over';
  feasibilitySummary: string;
  moneySavingTips: string[];
}

export interface GroceryItem {
  id: string;
  name: string;
  amount: string;
  category: string;
  checked: boolean;
  mealName: 'Breakfast' | 'Lunch' | 'Dinner' | 'General';
}

export interface MealPlan {
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  substitutions: Substitution[];
  budget: BudgetBreakdown;
}

export interface UserContext {
  dayType: string;         // e.g. "Busy Workday", "Active Sunday", etc.
  energyLevel: 'low' | 'medium' | 'high';
  dietaryPreference: string; // e.g. "None", "Vegetarian", "Vegan", "Gluten-Free", "Keto"
  budgetLimit: number;      // e.g. 25
  peopleCount: number;      // e.g. 2
  pantryItems: string[];    // items already owned
  additionalDetails: string; // text input for customization
}
