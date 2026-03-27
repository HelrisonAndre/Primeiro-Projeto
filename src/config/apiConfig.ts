// src/config/apiConfig.ts
export const API_CONFIG = {
  // A chave de API é injetada automaticamente via Secrets do AI Studio
  GEMINI_API_KEY: import.meta.env.VITE_GEMINI_API_KEY || '',
  
  // Modelos
  GEMINI_MODEL_ANALYSIS: 'gemini-3-flash-preview',
  GEMINI_MODEL_IMAGE: 'gemini-2.5-flash-image',
  GEMINI_MODEL_FUSION: 'gemini-3-pro-preview',
  
  // Configurações básicas
  MAX_RETRIES: 3,
  TIMEOUT_MS: 30000,
};
