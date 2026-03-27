import { aiClient } from "./aiClient";
import { API_CONFIG } from '../config/apiConfig';

export interface StyleAnalysisResult {
  styleName: string;
  artMovement: string;
  colorPalette: string[];
  lightingStyle: string;
  textureDescription: string;
  recommendedPrompts: string[];
  styleDNA: string;
  
  // NOVOS CAMPOS - ANÁLISE FORENSE AVANÇADA
  artisticReferences?: string[]; // Array de nomes de artistas/movimentos/escolas detectadas visualmente
  atmosphere?: string; // Descrição detalhada da atmosfera, mood e qualidade sensorial da cena
  
  // METADADOS DE ANÁLISE
  analysisConfidence?: {
    artisticReferences: number; // 0-100, quão confiante está nas referências detectadas
    atmosphere: number; // 0-100, quão clara é a atmosfera identificada
  };
}

export async function analyzeStyleFromImages(images: string[]): Promise<StyleAnalysisResult> {
  const parts: any[] = images.map(img => ({
    inlineData: {
      mimeType: img.split(';')[0].split(':')[1] || 'image/jpeg',
      data: img.split(',')[1]
    }
  }));
  
  parts.push({
    text: `
[STYLE_CREATOR_ANALYSIS_V2 - FORENSIC PROTOCOL]

ROLE: You are a Senior Forensic Image Analyst and Master of Reverse Prompt Engineering.
OBJECTIVE: Perform deep, exhaustive forensic analysis of the provided image(s) to extract ALL visual, technical, and artistic information.

CRITICAL CONTEXT:
- External image generation platforms (Stable Diffusion, Midjourney, etc.) are BLIND - they have NO access to the original images
- You MUST extract and describe EVERY detail with extreme precision
- Your analysis will be the ONLY source of information for recreating this style
- Be EXTREMELY descriptive, specific, and technical

MANDATORY ANALYSIS PROTOCOL:

1. ARTISTIC REFERENCES DETECTION:
   - Analyze the image for visual signatures, techniques, and stylistic traits that indicate influence from famous artists (illustrators, painters, photographers, art directors, fashion designers, filmmakers, etc.)
   - Identify distinctive characteristics: specific color palettes, brushwork techniques, light/shadow treatment, anatomical stylization, recurring textures, characteristic composition
   - Map the predominant art movement or visual school
   - LIST by name ALL artists, movements, or schools that are VISUALLY EVIDENT
   - If no clear references to specific artists are detected, return empty array []
   - NEVER invent or assume references not visually evident
   - Provide confidence level (0-100) for each reference detected

2. ATMOSPHERE AND MOOD ANALYSIS:
   - Evaluate the emotional and sensory state transmitted by the image
   - Describe the atmospheric quality (fog, air density, suspended particles, haze, mist, dust, etc.)
   - Identify the predominant emotional tone (dark, ethereal, melancholic, dramatic, mysterious, oppressive, haunting, serene, chaotic, etc.)
   - Map the sensory intensity (subtle, moderate, intense, overwhelming)
   - Synthesize into a concise but rich description that captures the overall "vibe" of the scene
   - Use precise and evocative adjectives that can be replicated in external prompts
   - Include: lighting mood, color temperature emotion, spatial atmosphere

3. TECHNICAL ANALYSIS (Existing fields):
   - Extract color palette (5-7 dominant colors in hex or descriptive names)
   - Analyze lighting style (direction, quality, temperature, contrast ratio)
   - Describe textures and materials with forensic precision
   - Identify rendering technique or capture method

4. STYLE DNA SYNTHESIS:
   - Create a technical paragraph summarizing the style for prompt engineering
   - Include: artistic movement, key visual characteristics, technical approach, atmospheric qualities
   - Make it replicable and actionable for external AI platforms

OUTPUT FORMAT:
Return a JSON object with the following structure:
{
  "styleName": "Creative name for this style",
  "artMovement": "Historical or modern art movement",
  "colorPalette": ["#hex1", "#hex2", ...],
  "lightingStyle": "Detailed lighting description",
  "textureDescription": "Detailed texture analysis",
  "recommendedPrompts": ["prompt1", "prompt2", "prompt3"],
  "styleDNA": "Technical summary paragraph",
  "artisticReferences": ["Artist Name 1", "Artist Name 2", ...], // or [] if none detected
  "atmosphere": "Detailed atmospheric and mood description",
  "analysisConfidence": {
    "artisticReferences": 85, // confidence percentage
    "atmosphere": 95
  }
}

ANALYSIS STANDARDS:
- Be EXTREMELY specific and descriptive
- Use technical and artistic terminology precisely
- QUANTIFY when possible (intensities, proportions, temperatures)
- NEVER use generic terms like "beautiful", "interesting", "nice"
- CONTEXTUALIZE each element within the overall composition
- PRIORITIZE visual evidence over interpretation
- If uncertain, describe what you see literally rather than guessing

Focus on VISUAL CHARACTERISTICS ONLY. Ignore subject content unless it directly relates to style.
Return ONLY valid JSON.
`
  });

  try {
    const response = await aiClient.generateContent({
      model: API_CONFIG.GEMINI_MODEL_ANALYSIS,
      contents: { parts }
    });
    
    const text = response.text || "{}";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const jsonString = jsonMatch ? jsonMatch[0] : text;
    
    try {
      return JSON.parse(jsonString);
    } catch (e) {
      console.error("Failed to parse style JSON", e);
      throw new Error("Failed to analyze style");
    }
  } catch (error) {
    console.error("Error in analyzeStyleFromImages:", error);
    throw error;
  }
}

export interface StyleExportData {
  styleName: string;
  userCustomName?: string;
  artMovement: string;
  colorPalette: string[];
  lightingStyle: string;
  textureDescription: string;
  recommendedPrompts: string[];
  styleDNA: string;
  
  // NOVOS CAMPOS EXPORTÁVEIS
  artisticReferences?: string[];
  atmosphere?: string;
  analysisConfidence?: {
    artisticReferences: number;
    atmosphere: number;
  };
  
  exportedAt: string;
  version: string;
}

export function exportStyleToJSON(style: StyleAnalysisResult, userCustomName?: string): StyleExportData {
  return {
    styleName: style.styleName,
    userCustomName: userCustomName || undefined,
    artMovement: style.artMovement,
    colorPalette: style.colorPalette,
    lightingStyle: style.lightingStyle,
    textureDescription: style.textureDescription,
    recommendedPrompts: style.recommendedPrompts,
    styleDNA: style.styleDNA,
    
    // NOVOS CAMPOS
    artisticReferences: style.artisticReferences || undefined,
    atmosphere: style.atmosphere || undefined,
    analysisConfidence: style.analysisConfidence || undefined,
    
    exportedAt: new Date().toISOString(),
    version: '1.0.0'
  };
}

export function downloadStyleJSON(style: StyleAnalysisResult, userCustomName?: string): void {
  const exportData = exportStyleToJSON(style, userCustomName);
  const fileName = userCustomName 
    ? `style_${userCustomName.replace(/\s+/g, '_').toLowerCase()}.json`
    : `style_${style.styleName.replace(/\s+/g, '_').toLowerCase()}.json`;
  
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
