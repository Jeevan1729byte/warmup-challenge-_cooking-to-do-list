import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. AI features will require this key.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FOR_BUILD",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// API endpoint to generate meal plans
app.post("/api/generate-plan", async (req, res) => {
  try {
    const context = req.body;
    if (!context) {
      return res.status(400).json({ error: "Context object is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured",
        details: "Please add your Gemini API Key in Settings > Secrets to enable plan generation."
      });
    }

    const ai = getAiClient();

    // Construct prompt based on user context
    const prompt = `
Generate a structured, personal Daily Meal Plan & Cooking To-Do List based on the following user day and parameters:

- Day Context: ${context.dayType}
- Energy/Time Level: ${context.energyLevel} (high energy enables more complex cooking, low energy requires very quick, low-prep or sheet-pan meals)
- Dietary Preferences/Allergies: ${context.dietaryPreference || "None"}
- Target Budget: $${context.budgetLimit} USD for the day
- Number of People: ${context.peopleCount}
- Ingredients already in Pantry: ${context.pantryItems && context.pantryItems.length > 0 ? context.pantryItems.join(", ") : "None"}
- Additional requests/custom schedule: ${context.additionalDetails || "None"}

Please design 3 meals (Breakfast, Lunch, Dinner) that fit these criteria.
Ensure that:
1. Breakfast, Lunch, and Dinner are balanced, realistic, and tasty.
2. The recipe steps (instructions) are written as logical, easy-to-follow cooking to-do items. Include duration estimates for individual steps where helpful.
3. Every ingredient has an estimated cost contribution in USD.
4. Total cooking times match the user's daily energy levels. For low energy, recipes should be 5-20 min max.
5. Provide at least 2-3 tailored ingredient substitutions (e.g. if dry herbs are cheaper, or gluten-free alternatives are needed, or replacements for expensive pantry ingredients if the budget is tight).
6. Provide a detailed budget feasibility summary. Sum the estimated costs of all meals and compare to the target. Give actionable, context-aware tips to stay under/on budget.

Note: The budget values MUST be realistic for the specified number of people (${context.peopleCount}). If the user's budget is highly unfeasible (e.g., $5 for 4 people), flag it clearly in the budget comments and offer survival budget suggestions.
`;

    // System instruction and schemas
    const mealSchema = {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Creative, appealing name of the meal" },
        description: { type: Type.STRING, description: "Mouth-watering, brief description of why this fits their day" },
        prepTimeMinutes: { type: Type.INTEGER, description: "Prep time in minutes" },
        cookTimeMinutes: { type: Type.INTEGER, description: "Cook time in minutes" },
        estimatedCost: { type: Type.NUMBER, description: "Total cooking cost for this meal in dollars" },
        ingredients: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Clean ingredient item name" },
              amount: { type: Type.STRING, description: "Quantity with units, scaled to the number of people" },
              estimatedCost: { type: Type.NUMBER, description: "Estimated retail cost contribution in dollars" }
            },
            required: ["name", "amount", "estimatedCost"]
          }
        },
        instructions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING, description: "Detailed instruction action step" },
              durationMinutes: { type: Type.INTEGER, description: "Optional time in minutes for this specific step" }
            },
            required: ["text"]
          }
        }
      },
      required: ["name", "description", "prepTimeMinutes", "cookTimeMinutes", "estimatedCost", "ingredients", "instructions"]
    };

    const substitutionSchema = {
      type: Type.OBJECT,
      properties: {
        originalIngredient: { type: Type.STRING, description: "Ingredient to find alternative for" },
        alternative: { type: Type.STRING, description: "Suggested substitute ingredient" },
        reason: { type: Type.STRING, description: "Why it makes sense e.g. lower budget, easier prep, allergen protection" },
        costImpact: { type: Type.STRING, description: "Must be: 'lower', 'similar', or 'higher'" },
        budgetTip: { type: Type.STRING, description: "Culinary tip on using this substitute to minimize waste" }
      },
      required: ["originalIngredient", "alternative", "reason", "costImpact"]
    };

    const budgetSchema = {
      type: Type.OBJECT,
      properties: {
        totalTarget: { type: Type.NUMBER, description: "User's specified daily budget ceiling" },
        totalEstimated: { type: Type.NUMBER, description: "Sum total of breakfast, lunch, and dinner costs" },
        status: { type: Type.STRING, description: "Must be: 'under' (totalEstimated < totalTarget), 'on-budget' (close or equal), or 'over' (totalEstimated > totalTarget)" },
        feasibilitySummary: { type: Type.STRING, description: "Candid evaluation of whether their target budget is sufficient for this day, especially considering their schedule." },
        moneySavingTips: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "2-3 targeted, practical recommendations for buying bulk, food hacking, or repurposing leftovers from dinner to lunch."
        }
      },
      required: ["totalTarget", "totalEstimated", "status", "feasibilitySummary", "moneySavingTips"]
    };

    const mealPlanSchema = {
      type: Type.OBJECT,
      properties: {
        breakfast: mealSchema,
        lunch: mealSchema,
        dinner: mealSchema,
        substitutions: {
          type: Type.ARRAY,
          items: substitutionSchema
        },
        budget: budgetSchema
      },
      required: ["breakfast", "lunch", "dinner", "substitutions", "budget"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert Culinary Consultant & Daily Meal Budgeting Analyst who designs nutritious, efficient, and cost-effective meals matching a home cook's hectic schedule, energy level, and wallet.",
        responseMimeType: "application/json",
        responseSchema: mealPlanSchema,
        temperature: 0.2, // slightly lower for structured accuracy
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response received from Gemini model.");
    }

    const mealPlan = JSON.parse(text);
    return res.json(mealPlan);

  } catch (error: any) {
    console.error("Gemini meal generation error:", error);
    return res.status(500).json({
      error: "Failed to generate meal plan",
      details: error.message || error.toString()
    });
  }
});

// Configure Vite or Serve static bundle
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
