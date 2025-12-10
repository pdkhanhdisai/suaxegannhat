import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Analyze user query to return relevant service tags
export const analyzeSearchQuery = async (query: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `User query: "${query}". 
      Identify the specific vehicle repair or service needed. 
      Return a JSON array of standardized Vietnamese tags that mechanics commonly use.
      
      Common tags to map to: 
      - "thay nhớt" (for oil, lubricant)
      - "vá xe" (for flat tire, puncture, lủng bánh, bơm hơi)
      - "làm máy" (for engine issues, dead engine, smoke)
      - "điện xe" (for battery, lights, start button, horn, bình điện)
      - "rửa xe" (wash)
      - "phụ tùng" (parts, accessories, gương, ốc)
      - "sơn xe" (paint)
      - "cứu hộ" (rescue)
      
      If the query implies selling/buying vehicles or parts, add "mua bán".
      If the query mentions a specific brand (Honda, Yamaha), include it as a tag.
      
      Return ONLY the JSON array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as string[];
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return []; // Fallback to empty filter
  }
};

// Generate a shop description based on services and owner name
export const generateShopDescription = async (owner: string, services: string[]): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Write a short, catchy 1-sentence marketing description (in Vietnamese) for a bike repair shop owned by ${owner}. 
      They offer these services: ${services.join(', ')}.`,
    });
    return response.text || "Cửa hàng sửa xe uy tín, tận tâm.";
  } catch (error) {
    return "Cửa hàng sửa xe chuyên nghiệp.";
  }
};