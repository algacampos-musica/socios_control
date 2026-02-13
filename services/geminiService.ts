
import { GoogleGenAI, Type } from "@google/genai";
import { AppProposal } from "../types";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY}); as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAppProposal = async (idea: string): Promise<AppProposal> => {
  // Upgraded model to gemini-3-pro-preview for complex reasoning and planning task
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Transforme esta ideia em um plano detalhado de aplicativo: "${idea}". Responda em Português.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          concept: { type: Type.STRING },
          targetAudience: { type: Type.STRING },
          features: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                complexity: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] }
              },
              required: ['title', 'description', 'complexity']
            }
          },
          stack: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phase: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ['phase', 'tasks']
            }
          }
        },
        required: ['name', 'concept', 'targetAudience', 'features', 'stack', 'roadmap']
      }
    }
  });

  // Accessing response.text as a property (getter) and providing a fallback for JSON parsing
  const responseText = response.text || '{}';
  return JSON.parse(responseText);
};
