import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createUser, deleteUser, updateUser } from '../../api/endpoints/users';
import type { CreateUser, UpdateUser, User, UserResponse } from '../../api/schemas/user';
import { userKeys } from './queries';

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation<UserResponse, Error, CreateUser>({
    mutationFn: async (data) => {
      const response = await createUser(data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation<UserResponse, Error, UpdateUser & { id: string }>({
    mutationFn: async (data) => {
      const response = await updateUser(data);
      return response;
    },
    onMutate: async ({ id, ...data }) => {
      // Cancel outgoing fetches
      await queryClient.cancelQueries({ queryKey: userKeys.detail(id) });

      // Get current user
      const previousUser = queryClient.getQueryData<User>(
        userKeys.detail(id)
      );

      // Optimistically update
      if (previousUser) {
        queryClient.setQueryData<User>(userKeys.detail(id), {
          ...previousUser,
          ...data,
        });
      }

      return { previousUser: previousUser as User };
    },
    onError: (err, { id }, context: { previousUser: User }) => {
      // Rollback on error
      if (context?.previousUser) {
        queryClient.setQueryData(userKeys.detail(id), context.previousUser);
      }
    },
    onSettled: (_, __, { id }) => {
      // Refetch after error or success
      queryClient.invalidateQueries({ queryKey: userKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { id: string }>({
    mutationFn: async (data) => {
      await deleteUser(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}