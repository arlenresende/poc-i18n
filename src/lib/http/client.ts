import axios from 'axios';
import { requestInterceptor, responseErrorInterceptor } from './interceptors';

export const BASE_URL = '/api'
const TIMEOUT = 10000; // 10 seconds

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(requestInterceptor);
apiClient.interceptors.response.use(
  (response) => {
    console.log('[Axios Response Interceptor]', {
      url: response.config.url,
      method: response.config.method,
      status: response.status,
      data: response.data
    });
    return response;
  },
  responseErrorInterceptor
);

export interface PaginationParams {
  limit?: number;
  offset?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  hasMore: boolean;
}

export interface CursorParams {
  limit?: number;
  cursor?: string;
}

export interface CursorResponse<T> {
  data: T[];
  nextCursor?: string;
  hasMore: boolean;
}

export function createEndpoint<TRequest, TResponse>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  url: string,
  config: {
    schema: {
      request?: (data: unknown) => TRequest;
      response: (data: unknown) => TResponse;
    };
    signal?: AbortSignal;
  }
) {
  const requestFn = async (data?: TRequest) => {
    try {
      let finalUrl = url;
      const params: Record<string, any> = {};
      const requestData = { ...data } as Record<string, any>;

      // Extract route params from the URL and data
      const routeParams = url.match(/:[a-zA-Z]+/g) || [];
      routeParams.forEach((param) => {
        const paramName = param.slice(1); // Remove the : prefix
        if (requestData && paramName in requestData) {
          finalUrl = finalUrl.replace(param, requestData[paramName]);
          delete requestData[paramName];
        }
      });

      // Use remaining data as query params for GET or body for other methods
      const requestConfig = {
        method,
        url: finalUrl,
        ...(method === 'GET' ? { params: requestData } : { data: requestData }),
        signal: config.signal,
      };

      console.log(`[HTTP Request] ${method} ${url}`, {
        method,
        finalUrl,
        requestConfig,
        headers: apiClient.defaults.headers,
        baseURL: apiClient.defaults.baseURL,
      });

      const response = await apiClient.request(requestConfig);

      console.log(`[HTTP Response] ${method} ${finalUrl}`, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data,
      });

      const parsedResponse = config.schema.response(response.data);
      console.log(`[HTTP Parsed Response] ${method} ${finalUrl}`, parsedResponse);

      return parsedResponse;
    } catch (error) {
      console.error(`[HTTP Error] ${method} ${url}`, error);
      if (axios.isAxiosError(error) && error.response?.data) {
        const parsedError = config.schema.response(error.response.data);
        console.error(`[HTTP Parsed Error] ${method} ${url}`, parsedError);
        throw parsedError;
      }
      throw error;
    }
  };

  return requestFn;
}