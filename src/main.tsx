import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import './i18n/config'
import { LanguageLayout } from './components/LanguageLayout'
import { Home } from './pages/Home'
import { DEFAULT_LANGUAGE } from './i18n/config'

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
        path: 'app',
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
