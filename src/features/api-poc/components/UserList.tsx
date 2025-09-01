import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useUsers } from '../../user/queries';
import { useCreateUser, useDeleteUser } from '../../user/mutations';
import { useApiError } from '../../../hooks/useApiError';
import type { CreateUser, User, UsersResponse } from '../../../api/schemas/user';

export function UserList() {
  const [newUserName, setNewUserName] = useState('');
  const { handleError } = useApiError({});
  const { lang } = useParams();

  console.log('[UserList] Componente renderizado');

  const { data, isLoading, error } = useUsers();

  console.log('[UserList] Query State:', {
    data,
    isLoading,
    error,
    hasData: !!data,
    dataType: data ? typeof data : 'undefined',
    dataKeys: data ? Object.keys(data) : [],
    dataValue: data ? JSON.stringify(data, null, 2) : 'undefined',
    rawData: data,
  });

  console.log('[UserList] Data Structure:', {
    isArray: Array.isArray(data?.data),
    dataLength: data?.data?.length,
    firstItem: data?.data?.[0],
  });

  const createUser = useCreateUser();

  const deleteUser = useDeleteUser();

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim()) return;

    const newUser: CreateUser = {
      status: 'active',
      name: newUserName,
      email: `${newUserName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
    };

    createUser.mutate(newUser, {
      onError: handleError,
      onSuccess: () => setNewUserName(''),
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Users</h1>
        <form onSubmit={handleCreateUser} className="flex gap-2">
          <input
            type="text"
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
            placeholder="Enter user name"
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={createUser.isPending}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {createUser.isPending ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data?.data.map((user: User) => (
          <div
            key={user.id}
            className="p-4 bg-white rounded-lg shadow-md space-y-4"
          >
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold">{user.name}</h2>
                <p className="text-gray-600">{user.email}</p>
              </div>
              <button
                onClick={() => deleteUser.mutate({ id: user.id }, { onError: handleError })}
                disabled={deleteUser.isPending}
                className="text-red-500 hover:text-red-600 disabled:opacity-50"
              >
                {deleteUser.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
            <Link
              to={`/${lang}/app/users/${user.id}`}
              className="block text-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              View Details
            </Link>
          </div>
        ))}
      </div>

      {data?.data.length === 0 && (
        <div className="text-center text-gray-500 py-8">
          No users found. Create one to get started!
        </div>
      )}
    </div>
  );
}