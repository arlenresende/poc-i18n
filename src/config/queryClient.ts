import { QueryClient } from '@tanstack/react-query';
import { ApiError, ErrorCodes } from '../lib/http';

function getRetryDelay(failureCount: number, error: unknown) {
  if (!(error instanceof ApiError)) {
    return 1000 * Math.min(failureCount, 3);
  }

  // Don't retry on specific error types
  if (
    [ErrorCodes.UNAUTHORIZED, ErrorCodes.FORBIDDEN, ErrorCodes.NOT_FOUND].includes(
      error.code as ErrorCodes
    )
  ) {
    return 0;
  }

  // Exponential backoff with jitter
  const baseDelay = 1000;
  const maxDelay = 10000;
  const exponentialDelay = baseDelay * Math.pow(2, failureCount - 1);
  const jitter = Math.random() * 0.5 + 0.5; // Random value between 0.5 and 1
  return Math.min(exponentialDelay * jitter, maxDelay);
}

export const queryClient = new QueryClient({
  logger: {
    log: (...args) => console.log('[Query]', ...args),
    warn: (...args) => console.warn('[Query]', ...args),
    error: (...args) => console.error('[Query]', ...args),
  },
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000, // 30 seconds
      gcTime: 5 * 60 * 1000, // 5 minutes
      onSuccess: (data) => {
        console.log('[Query Success]', { data });
      },
      onError: (error) => {
        console.error('[Query Error]', { error });
      },
      retry: (failureCount, error) => {
        if (!(error instanceof ApiError)) {
          return failureCount < 3;
        }

        // Don't retry on specific error types
        if (
          [ErrorCodes.UNAUTHORIZED, ErrorCodes.FORBIDDEN, ErrorCodes.NOT_FOUND].includes(
            error.code as ErrorCodes
          )
        ) {
          return false;
        }

        // Retry up to 3 times for other errors
        return failureCount < 3;
      },
      retryDelay: getRetryDelay,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: (failureCount, error) => {
        if (!(error instanceof ApiError)) {
          return failureCount < 3;
        }

        // Don't retry mutations on any client error
        if (error.status && error.status < 500) {
          return false;
        }

        // Retry server errors up to 2 times
        return failureCount < 2;
      },
      retryDelay: getRetryDelay,
    },
  },
});