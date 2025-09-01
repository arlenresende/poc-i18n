export * from './user';
export * from './order';

// Common schemas
import { z } from 'zod';

export const paginationSchema = z.object({
  limit: z.number().int().min(1).max(100).optional().default(10),
  offset: z.number().int().min(0).optional().default(0),
});

export const cursorPaginationSchema = z.object({
  limit: z.number().int().min(1).max(100).optional().default(10),
  cursor: z.string().optional(),
});

export type PaginationParams = z.infer<typeof paginationSchema>;
export type CursorPaginationParams = z.infer<typeof cursorPaginationSchema>;