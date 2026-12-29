import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { SessionProvider } from '@/features/auth/SessionProvider'
import { toAppError } from '@/lib/errors'
import { routes } from './routes'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // Só vale insistir quando a falha pode ser passageira.
      retry: (count, error) => count < 2 && ['network', 'unknown'].includes(toAppError(error).code),
    },
  },
})
const router = createBrowserRouter(routes)

export const App = () => (
  <QueryClientProvider client={queryClient}>
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  </QueryClientProvider>
)
