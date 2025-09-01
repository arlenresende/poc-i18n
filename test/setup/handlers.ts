import { http, HttpResponse } from 'msw';

const BASE_URL = 'http://localhost:3000/api';

export const handlers = [
  // User handlers
  http.get(`${BASE_URL}/users/:id`, ({ params }) => {
    const { id } = params;
    return HttpResponse.json({
      id,
      name: 'John Doe',
      email: 'john@example.com',
    });
  }),

  http.patch(`${BASE_URL}/users/:id`, async ({ params, request }) => {
    const { id } = params;
    const data = await request.json();

    return HttpResponse.json({
      id,
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }),

  // Orders handlers
  http.get(`${BASE_URL}/orders`, ({ request }) => {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get('limit') ?? '10');
    const offset = Number(url.searchParams.get('offset') ?? '0');

    const orders = Array.from({ length: limit }, (_, i) => ({
      id: `order-${offset + i + 1}`,
      status: 'pending',
      total: 100 + i * 10,
      createdAt: new Date().toISOString(),
    }));

    return HttpResponse.json({
      data: orders,
      total: 100,
      hasMore: offset + limit < 100,
    });
  }),

  // Error handlers
  http.get(`${BASE_URL}/error/401`, () => {
    return new HttpResponse(null, {
      status: 401,
      statusText: 'Unauthorized',
    });
  }),

  http.get(`${BASE_URL}/error/404`, () => {
    return new HttpResponse(null, {
      status: 404,
      statusText: 'Not Found',
    });
  }),

  http.get(`${BASE_URL}/error/500`, () => {
    return new HttpResponse(null, {
      status: 500,
      statusText: 'Internal Server Error',
    });
  }),
];