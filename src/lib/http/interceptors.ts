import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { authManager } from './auth';
import { ApiError, ErrorCodes, mapHttpError } from './errors';
import { logger } from './logger';

export function requestInterceptor(config: InternalAxiosRequestConfig) {
  const accessToken = authManager.getAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
}

export async function responseErrorInterceptor(error: AxiosError) {
  const originalRequest = error.config;

  if (!originalRequest) {
    logger.error('Erro na requisição sem configuração', { error });
    return Promise.reject(
      new ApiError(ErrorCodes.NETWORK_ERROR, 'Erro de rede')
    );
  }

  // Handle network errors
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      logger.error('Timeout na requisição', { error });
      return Promise.reject(
        new ApiError(ErrorCodes.TIMEOUT_ERROR, 'Tempo limite excedido')
      );
    }

    if (error.message === 'canceled') {
      logger.info('Requisição cancelada', { error });
      return Promise.reject(
        new ApiError(ErrorCodes.CANCELED, 'Requisição cancelada')
      );
    }

    logger.error('Erro de rede', { error });
    return Promise.reject(
      new ApiError(ErrorCodes.NETWORK_ERROR, 'Erro de conexão')
    );
  }

  const { status, data } = error.response;

  // Handle 401 with refresh token
  if (
    status === 401 &&
    !originalRequest._retry &&
    originalRequest.url !== '/api/auth/refresh'
  ) {
    originalRequest._retry = true;

    try {
      await authManager.refreshAccessToken();
      return originalRequest;
    } catch (refreshError) {
      logger.error('Falha no refresh do token', { error: refreshError });
      return Promise.reject(
        new ApiError(ErrorCodes.UNAUTHORIZED, 'Sessão expirada')
      );
    }
  }

  // Map error response
  const message = data?.message || error.message;
  const apiError = mapHttpError(status, message);

  if (apiError.status >= 500) {
    logger.error('Erro do servidor', {
      status,
      message: apiError.message,
      details: data,
    });
  } else {
    logger.warn('Erro do cliente', {
      status,
      message: apiError.message,
      details: data,
    });
  }

  return Promise.reject(apiError);
}