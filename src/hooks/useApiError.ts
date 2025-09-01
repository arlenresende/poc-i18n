import { useCallback } from 'react';
import { ApiError, ErrorCodes } from '../lib/http';

interface UseApiErrorOptions {
  onUnauthorized?: () => void;
}

export function useApiError({ onUnauthorized }: UseApiErrorOptions = {}) {
  const handleError = useCallback(
    (error: unknown) => {
      if (!(error instanceof ApiError)) {
        console.error('Erro inesperado:', error);
        return;
      }

      switch (error.code) {
        case ErrorCodes.UNAUTHORIZED:
          onUnauthorized?.();
          console.warn('Sessão expirada');
          break;

        case ErrorCodes.FORBIDDEN:
          console.error('Acesso negado');
          break;

        case ErrorCodes.NOT_FOUND:
          console.error('Recurso não encontrado');
          break;

        case ErrorCodes.VALIDATION_ERROR:
          console.warn('Erro de validação:', error.message);
          break;

        case ErrorCodes.BUSINESS_ERROR:
          console.warn('Erro de regra:', error.message);
          break;

        case ErrorCodes.RATE_LIMIT:
          console.warn('Muitas requisições');
          break;

        case ErrorCodes.NETWORK_ERROR:
          console.error('Erro de conexão');
          break;

        case ErrorCodes.TIMEOUT_ERROR:
          console.error('Tempo excedido');
          break;

        default:
          console.error('Erro:', error.message || 'Erro inesperado');
      }
    },
    [onUnauthorized]
  );

  return { handleError };
}