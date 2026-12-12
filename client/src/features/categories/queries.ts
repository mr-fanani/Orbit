import { useWrite } from '../../lib/queryKeys'
export function useCategories() {
  const m = useWrite()
  return { ...m, remove: (id: string) => m.send({ path: '/categories/' + id, method: 'DELETE' }) }
}
