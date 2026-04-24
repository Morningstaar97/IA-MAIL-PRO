import { GoogleGenAI } from "@google/genai";

export type Tone = 'professional' | 'empathetic' | 'urgent';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function transformEmail(draft: string, tone: Tone): Promise<string> {
  const model = "gemini-3-flash-preview";

  const systemInstruction = `
    You are an expert insurance advisor and professional copywriter.
    Your task is to transform rough email drafts into polished, professional, and HIGHLY CONCISE emails for clients in the insurance domain.
    
    TONE PROFILES:
    - 'professional': Standard, clear, objective. Minimalist but polite.
    - 'empathetic': More human and supportive. Good for claims or sensitive issues.
    - 'urgent': Very direct, focusing on deadlines and consequences.
    
    GUIDELINES:
    1. Maintain accuracy regarding insurance terminology.
    2. Be extremely direct and concise. Avoid all unnecessary "fluff".
    3. Ensure a clear Call to Action (CTA).
    4. Selected Tone for this request: ${tone}
    5. The final result must be short and effective.
    6. Language must remain the same as the input (likely French or English).
  `;

  const prompt = `
    Original Draft:
    ---
    ${draft}
    ---
    
    Please provide ONLY the transformed email text. Include a Subject Line at the top.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "Désolé, je n'ai pas pu générer l'email. Veuillez réessayer.";
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("Erreur de communication avec l'IA. Vérifiez votre connexion.");
  }
}
