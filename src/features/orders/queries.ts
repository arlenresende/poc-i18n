import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { getOrder, getOrders } from '../../api/endpoints';
import type { PaginationParams, OrdersResponse } from '../../api/schemas';

export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (params: PaginationParams & { userId?: string }) =>
    [...orderKeys.lists(), params] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
  userOrders: (userId: string) =>
    [...orderKeys.all, 'user', userId] as const,
};

export function useOrders(params: Omit<PaginationParams, 'page'> & { userId?: string; onError?: (error: Error) => void } = {}) {
  const { onError, ...queryParams } = params;
  return useInfiniteQuery<OrdersResponse, Error>({
    queryKey: orderKeys.list(queryParams),
    queryFn: async ({ pageParam = 1 }) => {
      console.log('Orders Query Params:', { ...queryParams, page: pageParam });
      const response = await getOrders({ ...queryParams, page: pageParam });
      console.log('Orders Response:', response);
      return response;
    },
    getNextPageParam: (lastPage, _pages) => {
      console.log('Orders Next Page Params:', { lastPage, pages: _pages });
      return lastPage.hasMore ? _pages.length + 1 : undefined;
    },
    onError: (error) => {
      console.error('Orders Query Error:', error);
      onError?.(error);
    },
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => getOrder({ id }),
    enabled: !!id,
  });
}

export function useUserOrders(userId: string, params: PaginationParams = {}) {
  return useQuery({
    queryKey: orderKeys.userOrders(userId),
    queryFn: () => getOrders({ ...params, userId }),
    enabled: !!userId,
    keepPreviousData: true,
  });
}