import { z } from 'zod';

export const orderItemSchema = z.object({
  id: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
  total: z.number().positive(),
});

export const orderSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  status: z.enum(['pending', 'processing', 'completed', 'cancelled']),
  items: z.array(orderItemSchema),
  subtotal: z.number().positive(),
  tax: z.number().min(0),
  total: z.number().positive(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const createOrderSchema = orderSchema.omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  items: z.array(
    orderItemSchema.omit({
      id: true,
      total: true,
    })
  ),
});

export const updateOrderSchema = z.object({
  status: orderSchema.shape.status,
});

export const orderResponseSchema = orderSchema;

export const ordersResponseSchema = z.object({
  data: z.array(orderSchema),
  total: z.number().int().min(0),
  hasMore: z.boolean(),
});

// Types
export type OrderItem = z.infer<typeof orderItemSchema>;
export type Order = z.infer<typeof orderSchema>;
export type CreateOrder = z.infer<typeof createOrderSchema>;
export type UpdateOrder = z.infer<typeof updateOrderSchema>;
export type OrderResponse = z.infer<typeof orderResponseSchema>;
export type OrdersResponse = z.infer<typeof ordersResponseSchema>;