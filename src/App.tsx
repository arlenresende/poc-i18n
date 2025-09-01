import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Route, Routes, useParams } from 'react-router-dom'
import { queryClient } from './config/queryClient'
import { UserList } from './features/api-poc/components/UserList'
import { UserDetails } from './features/api-poc/components/UserDetails'
import { OrderList } from './features/api-poc/components/OrderList'
import { OrderDetails } from './features/api-poc/components/OrderDetails'
import { Navigation } from './features/api-poc/components/Navigation'
import './App.css'

function App() {
  const { lang } = useParams()

  return (
    <QueryClientProvider client={queryClient} onError={(error) => {
      console.error('[QueryClientProvider Error]', error);
    }}>
      <div className="min-h-screen bg-gray-100">
        <Navigation />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<UserList />} />
            <Route path="/users/:id" element={<UserDetails />} />
            <Route path="/orders" element={<OrderList />} />
            <Route path="/orders/:id" element={<OrderDetails />} />
          </Routes>
        </main>
      </div>
      <ReactQueryDevtools />
    </QueryClientProvider>
  )
}

export default App
