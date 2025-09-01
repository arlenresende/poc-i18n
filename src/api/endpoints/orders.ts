import { z } from 'zod';
import { createEndpoint } from '../../lib/http';
import {
  type CreateOrder,
  type UpdateOrder,
  type OrderResponse,
  type OrdersResponse,
  createOrderSchema,
  updateOrderSchema,
  orderResponseSchema,
  ordersResponseSchema,
  type PaginationParams,
  paginationSchema,
} from '../schemas';

export const getOrders = createEndpoint<
  PaginationParams & { userId?: string },
  OrdersResponse
>('GET', '/orders', {
  schema: {
    request: (data) =>
      paginationSchema.extend({ userId: z.string().uuid().optional() }).parse(data),
    response: (data) => ordersResponseSchema.parse(data),
  },
});

export const getOrder = createEndpoint<{ id: string }, OrderResponse>(
  'GET',
  '/orders/:id',
  {
    schema: {
      response: (data) => orderResponseSchema.parse(data),
    },
  }
);

export const createOrder = createEndpoint<CreateOrder, OrderResponse>(
  'POST',
  '/orders',
  {
    schema: {
      request: (data) => createOrderSchema.parse(data),
      response: (data) => orderResponseSchema.parse(data),
    },
  }
);

export const updateOrder = createEndpoint<
  UpdateOrder & { id: string },
  OrderResponse
>('PATCH', '/orders/:id', {
  schema: {
    request: (data) => {
      const { id, ...rest } = data as any;
      return { id, ...updateOrderSchema.parse(rest) };
    },
    response: (data) => orderResponseSchema.parse(data),
  },
});

export const cancelOrder = createEndpoint<{ id: string }, OrderResponse>(
  'POST',
  '/orders/:id/cancel',
  {
    schema: {
      response: (data) => orderResponseSchema.parse(data),
    },
  }
);