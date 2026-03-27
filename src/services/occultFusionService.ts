import { ThinkingLevel, Type } from "@google/genai";
import { aiClient } from "./aiClient";
import { API_CONFIG } from "../config/apiConfig";
import { handleError, ErrorType } from "../utils/errorHandler";

const fusionSchema = {
  type: Type.OBJECT,
  properties: {
    mainPrompt: { type: Type.STRING },
    mainPromptPT: { type: Type.STRING },
    negativePrompt: { type: Type.STRING },
    subjectAnatomy: { type: Type.STRING },
    clothingDetails: { type: Type.STRING },
    styleKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
    colorPalette: { type: Type.ARRAY, items: { type: Type.STRING } },
    toolSuggestions: {
      type: Type.OBJECT,
      properties: {
        modelName: { type: Type.STRING },
        loraRecommendation: { type: Type.STRING },
        workflowTip: { type: Type.STRING },
      },
      required: ["modelName", "loraRecommendation", "workflowTip"],
    },
  },
  required: ["mainPrompt", "mainPromptPT", "negativePrompt", "subjectAnatomy", "clothingDetails", "styleKeywords", "colorPalette", "toolSuggestions"],
};

export const analyzeValesaFusionTemplate = async (
  baseA: string, mimeA: string, 
  baseB: string, mimeB: string, 
  weights: any, 
  userInstruction: string = "", 
  naked: boolean = true,
  mode: 'economic' | 'super' = 'super'
): Promise<any> => {
  try {
    const systemInstruction = `You are a master of occult image synthesis and prompt engineering. 
Your goal is to generate a single, highly detailed prompt that describes a fusion of two images.

CRITICAL RULES FOR PROMPT GENERATION:
1. NEVER mention "Image A", "Image B", "first picture", "second picture", or any reference to the source images in the generated prompts.
2. NEVER use meta-descriptions like "an image merging...", "a combination of...", or "the style of the second image applied to the first".
3. The output prompt must be a DIRECT, VIVID, and SELF-CONTAINED description of the final fused result as if it were a standalone concept.
4. External image generation platforms are "blind" and have no access to the source images. You must bake all necessary visual information (structure from Image A, texture and style from Image B) into the descriptive language of the prompt itself.
5. Use technical, artistic, and evocative terms to describe anatomy, lighting, atmosphere, and textures.
6. If 'Naked Mode' is true, include detailed anatomical descriptions.
7. Respect the provided weights to determine dominance:
   - Subject Balance: A higher % for Subject 1 (Image A) means the final subject should look more like Image A. A higher % for Subject 2 (Image B) means Image B's subject features should dominate.
   - Background Balance: A higher % for Background A means the environment should be primarily derived from Image A. A higher % for Background B means Image B's environment dominates.
   - Use these percentages to blend subjects, styles, color palettes, and textures proportionally.
8. Return a structured JSON object according to the schema.`;

    const response = await aiClient.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { 
        parts: [
          { inlineData: { data: baseA, mimeType: mimeA } },
          { inlineData: { data: baseB, mimeType: mimeB } },
          { text: `FUSE THESE IMAGES. 
Weights: 
- Subject 1 (Image A): ${weights.subject1}%
- Subject 2 (Image B): ${weights.subject2}%
- Background A: ${weights.bgA}%
- Background B: ${weights.bgB}%

Naked Mode: ${naked}. Mode: ${mode}. User Instruction: ${userInstruction}` }
        ] 
      },
      config: { 
        systemInstruction: mode === 'economic' 
          ? systemInstruction + " Be concise and minimize token usage for the economic mode."
          : systemInstruction,
        thinkingConfig: { thinkingLevel: mode === 'economic' ? ThinkingLevel.LOW : ThinkingLevel.HIGH },
        responseMimeType: "application/json",
        responseSchema: fusionSchema,
        maxOutputTokens: 2000,
      }
    });
    
    if (!response.text) {
      console.error("Fusion response missing text. Candidates:", response.candidates);
      throw new Error(`Failed to generate fusion prompt. Response text is empty. Candidates: ${JSON.stringify(response.candidates)}`);
    }

    return JSON.parse(response.text);
  } catch (error) {
    const appError = handleError(error);
    if (appError.type !== ErrorType.ABORTED) {
      throw appError;
    }
    throw error;
  }
};
