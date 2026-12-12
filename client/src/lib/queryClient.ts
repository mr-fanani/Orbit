import { QueryClient } from '@tanstack/react-query'
export const cache = new QueryClient({
  defaultOptions: {
    queries: { retry: false, staleTime: 15000, refetchOnWindowFocus: 'always' },
    mutations: { retry: false },
  },
})
export function refresh() {
  return cache.invalidateQueries({ queryKey: ['private'] })
}
export function reset() {
  void cache.cancelQueries()
  cache.clear()
}
