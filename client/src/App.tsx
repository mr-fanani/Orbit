import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { Suspense } from 'react'
import { cache } from './lib/queryClient'
import { Loading } from './components/common/Feedback'
import Router from './routes/router'
export default function App() {
  return (
    <QueryClientProvider client={cache}>
      <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Router />
        </Suspense>
        <Toaster theme="dark" position="top-center" />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
