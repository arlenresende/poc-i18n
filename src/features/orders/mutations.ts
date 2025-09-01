import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelOrder, createOrder, updateOrder } from '../../api/endpoints';
import type { CreateOrder, Order, UpdateOrder } from '../../api/schemas';
import { orderKeys } from './queries';

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      if (data.userId) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.userOrders(data.userId),
        });
      }
    },
  });
}

export function useUpdateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateOrder,
    onMutate: async ({ id, ...data }) => {
      await queryClient.cancelQueries({ queryKey: orderKeys.detail(id) });

      const previousOrder = queryClient.getQueryData<Order>(
        orderKeys.detail(id)
      );

      if (previousOrder) {
        queryClient.setQueryData<Order>(orderKeys.detail(id), {
          ...previousOrder,
          ...data,
        });
      }

      return { previousOrder };
    },
    onError: (err, { id }, context) => {
      if (context?.previousOrder) {
        queryClient.setQueryData(orderKeys.detail(id), context.previousOrder);
      }
    },
    onSettled: (data, _, { id }) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      if (data?.userId) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.userOrders(data.userId),
        });
      }
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelOrder,
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: orderKeys.detail(id) });

      const previousOrder = queryClient.getQueryData<Order>(
        orderKeys.detail(id)
      );

      if (previousOrder) {
        queryClient.setQueryData<Order>(orderKeys.detail(id), {
          ...previousOrder,
          status: 'cancelled',
        });
      }

      return { previousOrder };
    },
    onError: (err, { id }, context) => {
      if (context?.previousOrder) {
        queryClient.setQueryData(orderKeys.detail(id), context.previousOrder);
      }
    },
    onSettled: (data, _, { id }) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      if (data?.userId) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.userOrders(data.userId),
        });
      }
    },
  });
}