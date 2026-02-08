
import { GoogleGenAI, Type } from "@google/genai";
import { Challenge, Difficulty, Category } from "./types";

export const generateAIChallenges = async (count: number = 10, existingTitles: string[] = []): Promise<Challenge[]> => {
  // Fix: Initialize GoogleGenAI inside the function to ensure it always uses the most up-to-date API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Generate ${count} unique, positive, and safe daily life challenges for a habit-building app.
    
    Context Rules:
    - Audience: Global users (South Asia, MENA, West).
    - Tone: Motivating, simple, and realistic.
    - Safety: No illegal acts, no dangerous physical stunts, no medical advice, no adult content.
    - Diversity: Balance between Health, Productivity, Kindness, Learning, Fun, and Mindfulness.
    
    Formatting Rules:
    - Provide titles and descriptions in English, Bangla, and Arabic.
    - Avoid these existing challenges: ${existingTitles.join(", ")}.
    - Difficulty mapping: 
      'Easy' (10 XP, 5 Coins), 
      'Medium' (20 XP, 10 Coins), 
      'Hard' (35 XP, 18 Coins), 
      'Epic' (50 XP, 25 Coins).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              title_en: { type: Type.STRING },
              title_bn: { type: Type.STRING },
              title_ar: { type: Type.STRING },
              desc_en: { type: Type.STRING },
              desc_bn: { type: Type.STRING },
              desc_ar: { type: Type.STRING },
              difficulty: { type: Type.STRING, description: "Must be Easy, Medium, Hard, or Epic" },
              xp: { type: Type.INTEGER },
              coins: { type: Type.INTEGER },
              category: { type: Type.STRING, description: "Health, Productivity, Kindness, Learning, Fun, or Mindfulness" }
            },
            required: ["title_en", "title_bn", "desc_en", "desc_bn", "difficulty", "xp", "coins", "category"]
          }
        }
      }
    });

    // Fix: Correctly access the .text property of GenerateContentResponse
    const text = response.text;
    if (!text) throw new Error("Empty AI response");
    
    const rawChallenges = JSON.parse(text);
    
    // Final ID assignment based on current timestamp to prevent collisions
    const timestamp = Date.now();
    return rawChallenges.map((c: any, index: number) => ({
      ...c,
      id: timestamp + index
    }));
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
};
