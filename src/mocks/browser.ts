import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

console.log('[MSW] Configurando worker com handlers:', handlers);

export const worker = setupWorker(...handlers);

worker.events.on('request:start', ({ request }) => {
  console.log('[MSW] Iniciando requisição:', {
    url: request.url,
    method: request.method,
    headers: Object.fromEntries(request.headers.entries())
  });
});

worker.events.on('response:mocked', ({ response, request }) => {
  console.log('[MSW] Resposta mockada:', {
    url: request.url,
    status: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    body: response.body
  });
});

worker.events.on('request:end', ({ request, response }) => {
  console.log('[MSW] Finalizando requisição:', {
    url: request.url,
    response: response
  });
});;