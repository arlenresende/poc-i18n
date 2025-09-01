import { useNavigate, useParams } from 'react-router-dom';
import { useOrder } from '../../orders/queries';
import { useCancelOrder, useUpdateOrder } from '../../orders/mutations';
import { useApiError } from '../../../hooks/useApiError';
import type { Order } from '../../../api/schemas/order';

export function OrderDetails() {
  const { id, lang } = useParams<{ id: string; lang: string }>();
  const navigate = useNavigate();
  const { handleError } = useApiError({});

  const { data: order, isLoading } = useOrder(id!);

  const cancelOrder = useCancelOrder();

  const updateOrder = useUpdateOrder();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Order not found</p>
        <button
          onClick={() => navigate(`/${lang}/app/orders`)}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          Back to Orders
        </button>
      </div>
    );
  }

  const handleUpdateStatus = (newStatus: 'pending' | 'completed' | 'cancelled') => {
    updateOrder.mutate(
      {
        id: order.id,
        status: newStatus,
        items: order.items,
      },
      {
        onError: handleError,
      }
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Order #{order.id}</h1>
        <button
          onClick={() => navigate(`/${lang}/app/orders`)}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
        >
          Back to Orders
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <div>
              <h2 className="text-sm font-medium text-gray-500">Customer</h2>
              <p className="mt-1 text-lg">{order.user.name}</p>
              <p className="text-gray-600">{order.user.email}</p>
            </div>
            <div>
              <h2 className="text-sm font-medium text-gray-500">Status</h2>
              <span
                className={`inline-block mt-1 px-3 py-1 rounded-full ${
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
          </div>

          {order.status === 'pending' && (
            <div className="space-x-2">
              <button
                onClick={() => handleUpdateStatus('completed')}
                disabled={updateOrder.isPending}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
              >
                {updateOrder.isPending ? 'Updating...' : 'Mark as Completed'}
              </button>
              <button
                onClick={() => cancelOrder.mutate(order.id, { onError: handleError })}
                disabled={cancelOrder.isPending}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50"
              >
                {cancelOrder.isPending ? 'Cancelling...' : 'Cancel Order'}
              </button>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Order Items</h2>
          <div className="space-y-4">
            {order.items.map((item, index) => (
              <div
                key={index}
                className="flex justify-between items-center p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <h3 className="font-medium">{item.name}</h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">${item.price.toFixed(2)}</p>
                  <p className="text-gray-600">Quantity: {item.quantity}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 text-right">
            <p className="text-lg font-semibold">
              Total: $
              {order.items
                .reduce(
                  (total, item) => total + item.price * item.quantity,
                  0
                )
                .toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}