import { http, HttpResponse, delay } from 'msw';
import { z } from 'zod';
import { type User, type Order, type CreateUser, type UpdateUser } from '../api/schemas';

let users: User[] = [
  {
    id: crypto.randomUUID(),
    name: 'John Doe',
    email: 'john.doe@example.com',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let orders: Order[] = [
  {
    id: crypto.randomUUID(),
    userId: users[0].id,
    status: 'completed',
    items: [
      {
        id: crypto.randomUUID(),
        productId: crypto.randomUUID(),
        price: 29.99,
        quantity: 2,
        total: 59.98,
      },
    ],
    subtotal: 59.98,
    tax: 5.99,
    total: 65.97,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    userId: users[1].id,
    status: 'pending',
    items: [
      {
        id: crypto.randomUUID(),
        productId: crypto.randomUUID(),
        price: 39.99,
        quantity: 1,
        total: 39.99,
      },
    ],
    subtotal: 39.99,
    tax: 4.00,
    total: 43.99,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const handlers = [
  http.get('*/api/users', async ({ request }) => {
    await delay(100);
    console.log('[MSW] Interceptando requisição:', request.url);
    
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get('limit') ?? '10');
    const offset = Number(url.searchParams.get('offset') ?? '0');
    
    const paginatedUsers = users.slice(offset, offset + limit);
    
    const response = {
      data: paginatedUsers,
      total: users.length,
      hasMore: offset + limit < users.length,
    };
    
    console.log('[MSW] GET /api/users - Request:', {
      url: request.url,
      method: request.method,
      headers: Object.fromEntries(request.headers.entries()),
      params: { limit, offset }
    });

    console.log('[MSW] GET /api/users - Mock Data:', {
      allUsers: users.length,
      paginatedUsers: paginatedUsers.length,
      firstUser: paginatedUsers[0],
    });

    console.log('[MSW] GET /api/users - Response:', response);
    
    return HttpResponse.json(response, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }),

  http.get('*/api/users/:id', async ({ params, request }) => {
    await delay();
    console.log('[MSW] GET /api/users/:id - Request:', {
      url: request.url,
      params,
      allUsers: users.map(u => ({ id: u.id, name: u.name })),
    });
    const user = users.find((u) => u.id === params.id);
    if (!user) {
      console.log('[MSW] GET /api/users/:id - User not found:', params.id);
      return new HttpResponse(null, { status: 404 });
    }
    console.log('[MSW] GET /api/users/:id - Response:', user);
    return HttpResponse.json(user);
  }),

  http.post('/api/users', async ({ request }) => {
    await delay();
    const data = await request.json();
    const newUser: User = {
      id: crypto.randomUUID(),
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...(data as CreateUser),
    };
    users.push(newUser);
    return HttpResponse.json(newUser);
  }),

  http.patch('/api/users/:id', async ({ params, request }) => {
    await delay();
    const data = await request.json();
    const index = users.findIndex((u) => u.id === params.id);
    if (index === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    const updatedUser = { ...users[index], ...(data as UpdateUser), updatedAt: new Date().toISOString() };
    users[index] = updatedUser;
    return HttpResponse.json(updatedUser);
  }),

  http.delete('/api/users/:id', async ({ params }) => {
    await delay();
    const index = users.findIndex((u) => u.id === params.id);
    if (index === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    users = users.filter((u) => u.id !== params.id);
    return new HttpResponse(null, { status: 204 });
  }),

  // Orders
  http.get('/api/orders', async ({ request }) => {
    await delay(100); // Reduzindo o delay para 100ms
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? '1');
    const limit = Number(url.searchParams.get('limit') ?? '10');
    const start = (page - 1) * limit;
    const end = start + limit;

    console.log('[MSW] GET /api/orders Request:', { page, limit, start, end });

    const ordersWithUsers = orders.slice(start, end).map(order => {
      const user = users.find(u => u.id === order.userId);
      return { ...order, user };
    });

    const response = {
      data: ordersWithUsers,
      total: orders.length,
      hasMore: end < orders.length
    };

    console.log('[MSW] GET /api/orders Response:', response);
    return HttpResponse.json(response);
  }),

  http.get('/api/orders/:id', async ({ params }) => {
    await delay();
    const order = orders.find((o) => o.id === params.id);
    if (!order) {
      return new HttpResponse(null, { status: 404 });
    }

    const user = users.find((u) => u.id === order.userId);
    if (!user) {
      return new HttpResponse(null, { status: 404 });
    }

    return HttpResponse.json({ ...order, user });
  }),

  http.get('/api/users/:userId/orders', async ({ params }) => {
    await delay();
    const userOrders = orders.filter((o) => o.userId === params.userId);
    return HttpResponse.json(userOrders);
  }),

  http.patch('/api/orders/:id', async ({ params, request }) => {
    await delay();
    const data = await request.json();
    const index = orders.findIndex((o) => o.id === params.id);
    if (index === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    orders[index] = { ...orders[index], ...data, updatedAt: new Date().toISOString() };
    return HttpResponse.json(orders[index]);
  }),

  http.patch('/api/orders/:id/cancel', async ({ params }) => {
    await delay();
    const index = orders.findIndex((o) => o.id === params.id);
    if (index === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    if (orders[index].status !== 'pending') {
      return new HttpResponse(null, { status: 400 });
    }
    orders[index].status = 'cancelled';
    return HttpResponse.json(orders[index]);
  }),
];