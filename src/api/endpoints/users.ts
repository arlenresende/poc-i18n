import { createEndpoint } from '../../lib/http';
import {
  type CreateUser,
  type UpdateUser,
  type UserResponse,
  type UsersResponse,
  createUserSchema,
  updateUserSchema,
  userResponseSchema,
  usersResponseSchema,
  type PaginationParams,
  paginationSchema,
} from '../schemas';

export const getUsers = createEndpoint<PaginationParams, UsersResponse>(
  'GET',
  '/users',
  {
    schema: {
      request: (data) => {
        console.log('[getUsers] Request data:', data);
        return paginationSchema.parse(data);
      },
      response: (data) => {
        console.log('[getUsers] Raw response:', data);
        const parsed = usersResponseSchema.parse(data);
        console.log('[getUsers] Parsed response:', parsed);
        return parsed;
      },
    },
  }
);

export const getUser = createEndpoint<{ id: string }, UserResponse>(
  'GET',
  '/users/:id',
  {
    schema: {
      response: (data) => userResponseSchema.parse(data),
    },
  }
);

export const createUser = createEndpoint<CreateUser, UserResponse>(
  'POST',
  '/users',
  {
    schema: {
      request: (data) => createUserSchema.parse(data),
      response: (data) => userResponseSchema.parse(data),
    },
  }
);

export const updateUser = createEndpoint<
  UpdateUser & { id: string },
  UserResponse
>('PATCH', '/users/:id', {
  schema: {
    request: (data) => {
      const { id, ...rest } = data as any;
      return { id, ...updateUserSchema.parse(rest) };
    },
    response: (data) => userResponseSchema.parse(data),
  },
});

export const deleteUser = createEndpoint<{ id: string }, void>(
  'DELETE',
  '/users/:id',
  {
    schema: {
      response: () => undefined,
    },
  }
);