// src/services/aiClient.ts
import { GoogleGenAI, GenerateContentConfig } from "@google/genai";
import { API_CONFIG } from '../config/apiConfig';

export interface AIRequestParams {
  model: string;
  contents: any;
  config?: GenerateContentConfig;
  signal?: AbortSignal;
}

export class AIClient {
  private static instance: AIClient;
  private ai: GoogleGenAI;
  private requestCount: number = 0;
  private lastRequestTime: number = 0;

  private constructor() {
    const apiKey = API_CONFIG.GEMINI_API_KEY.replace(/[^\x00-\x7F]/g, "");
    
    if (!apiKey) {
      throw new Error("API key is missing. Please configure 'VITE_GEMINI_API_KEY' in the AI Studio Settings -> Secrets panel.");
    }
    
    this.ai = new GoogleGenAI({ apiKey });
  }

  public static getInstance(): AIClient {
    if (!AIClient.instance) {
      AIClient.instance = new AIClient();
    }
    return AIClient.instance;
  }

  public getAI(): GoogleGenAI {
    return this.ai;
  }

  public async generateContent(params: AIRequestParams): Promise<any> {
    this.requestCount++;
    this.lastRequestTime = Date.now();
    
    console.log(`🔄 [AIClient] Request #${this.requestCount} - Model: ${params.model}`);
    
    const maxRetries = 3;
    let lastError: any;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await this.ai.models.generateContent({
          model: params.model,
          contents: params.contents,
          config: params.config,
        });
        
        console.log(`✅ [AIClient] Request #${this.requestCount} completed successfully`);
        return response;
        
      } catch (error: any) {
        lastError = error;
        
        // Verificar se é erro de quota (429)
        const isQuotaError = error?.message?.includes('429') || 
                            error?.message?.includes('RESOURCE_EXHAUSTED') ||
                            error?.status === 429;
        
        if (isQuotaError) {
          // Extrair tempo de retry sugerido pela API
          const retryMatch = error?.message?.match(/retry in ([\d.]+)s/);
          const suggestedDelay = retryMatch ? parseFloat(retryMatch[1]) * 1000 : null;
          
          // Calcular backoff exponencial: 1s, 2s, 4s
          const backoffDelay = Math.min(4000, 1000 * Math.pow(2, attempt - 1));
          const delay = suggestedDelay ? Math.max(suggestedDelay, backoffDelay) : backoffDelay;
          
          console.warn(`⚠️ [AIClient] Quota error (attempt ${attempt}/${maxRetries}). Aguardando ${Math.ceil(delay/1000)}s...`);
          
          // Aguardar antes do próximo retry
          await new Promise(resolve => setTimeout(resolve, delay));
          
          // Não continuar retry se for a última tentativa
          if (attempt === maxRetries) {
            break;
          }
          continue;
        }
        
        // Para outros erros, não fazer retry automático
        throw error;
      }
    }
    
    // Se chegou aqui, todos os retries falharam
    console.error(`❌ [AIClient] Request #${this.requestCount} failed after ${maxRetries} attempts:`, lastError);
    throw lastError;
  }

  public async generateContentStream(params: AIRequestParams): Promise<any> {
    this.requestCount++;
    this.lastRequestTime = Date.now();
    
    console.log(`🔄 [AIClient] Stream Request #${this.requestCount} - Model: ${params.model}`);
    
    const maxRetries = 3;
    let lastError: any;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await this.ai.models.generateContentStream({
          model: params.model,
          contents: params.contents,
          config: params.config,
        });
        
        console.log(`✅ [AIClient] Stream Request #${this.requestCount} started successfully`);
        return response;
        
      } catch (error: any) {
        lastError = error;
        
        // Verificar se é erro de quota (429)
        const isQuotaError = error?.message?.includes('429') || 
                            error?.message?.includes('RESOURCE_EXHAUSTED') ||
                            error?.status === 429;
        
        if (isQuotaError && attempt < maxRetries) {
          const retryMatch = error?.message?.match(/retry in ([\d.]+)s/);
          const suggestedDelay = retryMatch ? parseFloat(retryMatch[1]) * 1000 : null;
          const backoffDelay = Math.min(4000, 1000 * Math.pow(2, attempt - 1));
          const delay = suggestedDelay ? Math.max(suggestedDelay, backoffDelay) : backoffDelay;
          
          console.warn(`⚠️ [AIClient] Stream Quota error (attempt ${attempt}/${maxRetries}). Aguardando ${Math.ceil(delay/1000)}s...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        throw error;
      }
    }
    
    throw lastError;
  }

  public getStats(): { requestCount: number; lastRequestTime: number } {
    return {
      requestCount: this.requestCount,
      lastRequestTime: this.lastRequestTime,
    };
  }

  public resetStats(): void {
    this.requestCount = 0;
    this.lastRequestTime = 0;
  }
}

// Export singleton instance
export const aiClient = AIClient.getInstance();
