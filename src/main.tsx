import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import './i18n/config'
import { LanguageLayout } from './components/LanguageLayout'
import { Home } from './pages/Home'
import { DEFAULT_LANGUAGE } from './i18n/config'

// Start the MSW worker in development
console.log('[App] Environment:', process.env.NODE_ENV);

if (process.env.NODE_ENV === 'development') {
  try {
    console.log('[MSW] Iniciando worker...');
    const { worker } = await import('./mocks/browser')
    await worker.start({
      onUnhandledRequest: (request, print) => {
        if (request.url.includes('/api')) {
          print.warning();
          console.warn('[MSW] Requisição não tratada:', request.url);
        }
        return 'bypass';
      },
      serviceWorker: {
        url: '/mockServiceWorker.js',
      },
    })
    console.log('[MSW] Worker iniciado com sucesso!');
  } catch (error) {
    console.error('[MSW] Erro ao iniciar worker:', error);
  }
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to={`/${DEFAULT_LANGUAGE}`} replace />,
  },
  {
    path: '/:lang',
    element: <LanguageLayout />,
    children: [
      {
        path: '',
        element: <Home />,
      },
      {
        path: 'app/*',
        element: <App />,
      },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
