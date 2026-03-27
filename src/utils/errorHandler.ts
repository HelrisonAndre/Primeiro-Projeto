// src/utils/errorHandler.ts
export enum ErrorType {
  API_KEY_INVALID = 'API_KEY_INVALID',
  RATE_LIMIT = 'RATE_LIMIT',
  NETWORK_ERROR = 'NETWORK_ERROR',
  IMAGE_PROCESSING = 'IMAGE_PROCESSING',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  ABORTED = 'ABORTED',
  UNKNOWN = 'UNKNOWN',
}

export interface AppError {
  type: ErrorType;
  message: string;
  details?: any;
  retryable: boolean;
}

export const createError = (
  type: ErrorType,
  message: string,
  details?: any,
  retryable = false
): AppError => ({
  type,
  message,
  details,
  retryable,
});

export function handleError(error: any): AppError {
  console.error('❌ [ErrorHandler] Error caught:', error);
  
  // API Key errors
  if (error?.message?.includes('API_KEY') || error?.message?.includes('apiKey')) {
    return createError(
      ErrorType.API_KEY_INVALID,
      'Chave de API inválida ou ausente. Configure em Configurações.',
      error,
      false
    );
  }
  
  // === NOVO: Rate limiting (429) - VERIFICAR SE JÁ EXISTE ===
  if (error?.message?.includes('429') || 
      error?.message?.includes('RESOURCE_EXHAUSTED') ||
      error?.message?.includes('quota exceeded') ||
      error?.status === 429) {
    
    // Extrair tempo de retry sugerido pela API
    const retryMatch = error?.message?.match(/retry in ([\d.]+)s/);
    const retryAfter = retryMatch ? parseFloat(retryMatch[1]) * 1000 : 60000; // default 60s
    
    return createError(
      ErrorType.RATE_LIMIT,
      `⚠️ Limite de quota da API excedido. Aguarde ${Math.ceil(retryAfter/1000)}s e tente novamente.`,
      { 
        retryAfter,
        quotaMetrics: error?.details?.find((d: any) => 
          d['@type'] === 'type.googleapis.com/google.rpc.QuotaFailure'
        )?.violations
      },
      true // retryable = true, mas com delay controlado
    );
  }
  
  // Network errors
  if (error?.name === 'TypeError' && error?.message?.includes('fetch')) {
    return createError(
      ErrorType.NETWORK_ERROR,
      'Erro de conexão. Verifique sua internet e tente novamente.',
      error,
      true
    );
  }
  
  // Abort (user cancelled)
  if (error?.name === 'AbortError' || error?.message?.includes('aborted')) {
    return createError(
      ErrorType.ABORTED,
      'Operação cancelada pelo usuário.',
      error,
      false
    );
  }
  
  // Image processing errors
  if (error?.message?.includes('image') || error?.message?.includes('canvas')) {
    return createError(
      ErrorType.IMAGE_PROCESSING,
      'Erro ao processar imagem. Tente outro arquivo ou formato.',
      error,
      false
    );
  }
  
  // Validation errors
  if (error?.message?.includes('validation') || error?.message?.includes('required')) {
    return createError(
      ErrorType.VALIDATION_ERROR,
      'Dados inválidos. Verifique os campos e tente novamente.',
      error,
      false
    );
  }
  
  // Unknown/Default
  return createError(
    ErrorType.UNKNOWN,
    error?.message || 'Erro inesperado. Tente novamente.',
    error,
    false
  );
}

export const getErrorMessage = (error: AppError): string => {
  const messages: Record<ErrorType, string> = {
    [ErrorType.API_KEY_INVALID]: '🔑 Configure sua chave de API nas Configurações',
    [ErrorType.RATE_LIMIT]: '⏳ Aguarde alguns segundos e tente novamente',
    [ErrorType.NETWORK_ERROR]: '🌐 Verifique sua conexão com a internet',
    [ErrorType.IMAGE_PROCESSING]: '🖼️ Erro ao processar imagem. Tente outro arquivo',
    [ErrorType.VALIDATION_ERROR]: '⚠️ Dados inválidos. Verifique os campos',
    [ErrorType.ABORTED]: '⚠️ Operação cancelada',
    [ErrorType.UNKNOWN]: '❌ Erro inesperado. Tente novamente',
  };
  return messages[error.type] || error.message;
};

export const getErrorIcon = (error: AppError): string => {
  const icons: Record<ErrorType, string> = {
    [ErrorType.API_KEY_INVALID]: '🔑',
    [ErrorType.RATE_LIMIT]: '⏳',
    [ErrorType.NETWORK_ERROR]: '🌐',
    [ErrorType.IMAGE_PROCESSING]: '🖼️',
    [ErrorType.VALIDATION_ERROR]: '⚠️',
    [ErrorType.ABORTED]: '⚠️',
    [ErrorType.UNKNOWN]: '❌',
  };
  return icons[error.type] || '❌';
};
