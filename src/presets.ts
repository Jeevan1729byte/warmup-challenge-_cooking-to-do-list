import { UserContext } from "./types";

export interface Preset {
  id: string;
  title: string;
  description: string;
  icon: string;
  context: UserContext;
}

export const PRESETS: Preset[] = [
  {
    id: "hectic-workday",
    title: "Hectic Workday & Gym",
    description: "Packed schedule, late workouts, needs fast meals with low cleanup and high protein.",
    icon: "Briefcase",
    context: {
      dayType: "Hectic workday with 4 meetings and an intense evening gym session at 7 PM",
      energyLevel: "low",
      dietaryPreference: "High-Protein",
      budgetLimit: 25,
      peopleCount: 1,
      pantryItems: ["Olive oil", "Salt & Pepper", "Garlic powder", "Soy sauce"],
      additionalDetails: "Need a breakfast I can drink or eat in 5 mins, and a dinner with minimal cooking pots."
    }
  },
  {
    id: "budget-feast",
    title: "Tight Budget Family Prep",
    description: "Preparing 3 full meals for a family of 4, aiming for low cost but maximum warmth.",
    icon: "Users",
    context: {
      dayType: "Lazy Sunday family cooking day at home with kids playing",
      energyLevel: "high",
      dietaryPreference: "Kid-Friendly",
      budgetLimit: 30,
      peopleCount: 4,
      pantryItems: ["Rice", "Flour", "Salt", "Sugar", "Cooking oil", "Onions"],
      additionalDetails: "Need to feed 4 people under $30 today. Leftover-friendly so we can eat parts of it tomorrow."
    }
  },
  {
    id: "comfort-sickday",
    title: "Low-Energy Sick Day",
    description: "Low energy feel-good meals for recovering alone under a tight time limit.",
    icon: "HeartPulse",
    context: {
      dayType: "Feeling under the weather, resting in bed, very low strength",
      energyLevel: "low",
      dietaryPreference: "None",
      budgetLimit: 15,
      peopleCount: 1,
      pantryItems: ["Honey", "Ginger", "Lemon", "Salt", "Pepper"],
      additionalDetails: "Soups or warming foods only. No complex steps or chopping if possible, extremely short cooking times."
    }
  },
  {
    id: "summer-wfh",
    title: "Summer WFH (Gluten-Free)",
    description: "Refreshing light dishes. Gluten-free substitute request with zero heavy oven cooking.",
    icon: "Sun",
    context: {
      dayType: "Working from home in 85F summer weather, sitting at desk most of the day",
      energyLevel: "medium",
      dietaryPreference: "Gluten-Free",
      budgetLimit: 20,
      peopleCount: 2,
      pantryItems: ["Olive oil", "Apple cider vinegar", "Can of tuna", "Salt"],
      additionalDetails: "Keep it refreshing, light, and grain-free or gluten-free. Focus on salad or cold assembly."
    }
  }
];
