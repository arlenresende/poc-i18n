import { useQuery } from '@tanstack/react-query';
import { getUser, getUsers } from '../../api/endpoints/users';
import type { PaginationParams, UsersResponse, UserResponse } from '../../api/schemas';

export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: PaginationParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

export function useUsers(params: PaginationParams & { onError?: (error: Error) => void } = { limit: 10, offset: 0 }) {
  const { onError, limit = 10, offset = 0 } = params;
  const queryParams = { limit, offset };
  return useQuery<UsersResponse, Error>({
    queryKey: userKeys.list(queryParams),
    queryFn: () => getUsers(queryParams),
    onError: (error: Error) => {
      console.error('Users Query Error:', error);
      onError?.(error);
    },
  });
}

export function useUser(id: string) {
  return useQuery<UserResponse, Error>({
    queryKey: userKeys.detail(id),
    queryFn: () => getUser({ id }),
    enabled: !!id,
  });
}