import { Link, useParams } from 'react-router-dom';
import { useOrders } from '../../orders/queries';
import { useCancelOrder } from '../../orders/mutations';
import { useApiError } from '../../../hooks/useApiError';
import type { Order } from '../../../api/schemas';

export function OrderList() {
  const { handleError } = useApiError({});
  const { lang } = useParams();

  const { data: orders, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } = useOrders({
    onError: handleError,
    limit: 10
  });

  const cancelOrder = useCancelOrder({
    onError: handleError,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
      </div>
    );
  }

  const flatOrders = orders?.pages.flatMap((page) => page.data) ?? [] as Order[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Orders</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {flatOrders.map((order) => (
          <div
            key={order.id}
            className="p-4 bg-white rounded-lg shadow-md space-y-4"
          >
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold">Order #{order.id}</h2>
                <p className="text-gray-600">
                  Customer: {order.user.name}
                </p>
                <p className="text-gray-600">
                  Items: {order.items.length}
                </p>
              </div>
              <span
                className={`px-2 py-1 text-xs rounded-full ${
                  order.status === 'completed'
                    ? 'bg-green-100 text-green-800'
                    : order.status === 'cancelled'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {order.status}
              </span>
            </div>

            <div className="flex gap-2">
              <Link
                to={`/${lang}/app/orders/${order.id}`}
                className="flex-1 text-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                View Details
              </Link>
              {order.status === 'pending' && (
                <button
                  onClick={() => cancelOrder.mutate(order.id)}
                  disabled={cancelOrder.isPending}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50"
                >
                  {cancelOrder.isPending ? 'Cancelling...' : 'Cancel'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {flatOrders.length === 0 && (
        <div className="text-center text-gray-500 py-8">
          No orders found.
        </div>
      )}

      {hasNextPage && (
        <div className="flex justify-center">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            {isFetchingNextPage ? 'Loading more...' : 'Load More'}
          </button>
        </div>
      )}
    </div>
  );
}