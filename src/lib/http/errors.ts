export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: unknown,
    public status?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const ErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  BUSINESS_ERROR: 'BUSINESS_ERROR',
  RATE_LIMIT: 'RATE_LIMIT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  CANCELED: 'CANCELED',
} as const;

export type ErrorCode = keyof typeof ErrorCodes;

export function mapHttpError(status: number, message?: string): ApiError {
  switch (status) {
    case 400:
      return new ApiError(
        ErrorCodes.VALIDATION_ERROR,
        message ?? 'Dados inválidos',
        undefined,
        status
      );
    case 401:
      return new ApiError(
        ErrorCodes.UNAUTHORIZED,
        message ?? 'Não autorizado',
        undefined,
        status
      );
    case 403:
      return new ApiError(
        ErrorCodes.FORBIDDEN,
        message ?? 'Acesso negado',
        undefined,
        status
      );
    case 404:
      return new ApiError(
        ErrorCodes.NOT_FOUND,
        message ?? 'Recurso não encontrado',
        undefined,
        status
      );
    case 409:
      return new ApiError(
        ErrorCodes.CONFLICT,
        message ?? 'Conflito de dados',
        undefined,
        status
      );
    case 422:
      return new ApiError(
        ErrorCodes.BUSINESS_ERROR,
        message ?? 'Erro de regra de negócio',
        undefined,
        status
      );
    case 429:
      return new ApiError(
        ErrorCodes.RATE_LIMIT,
        message ?? 'Muitas requisições',
        undefined,
        status
      );
    default:
      return new ApiError(
        ErrorCodes.INTERNAL_ERROR,
        message ?? 'Erro interno do servidor',
        undefined,
        status
      );
  }
}