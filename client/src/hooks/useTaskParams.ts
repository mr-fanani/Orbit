import { useSearchParams } from 'react-router-dom'
import { useEffect } from 'react'
export function useTaskParams() {
  const [params, set] = useSearchParams()
  function change(key: string, value: string) {
    set(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (key !== 'page') next.delete('page')
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }
  const query = new URLSearchParams(params)
  query.delete('task')
  query.delete('mode')
  return { params, change, query }
}
export function usePageFallback(totalPages?: number) {
  const { params, change } = useTaskParams()
  const page = Number(params.get('page') || 1)
  useEffect(() => {
    if (totalPages !== undefined && page > Math.max(1, totalPages))
      change('page', String(Math.max(1, totalPages)))
  }, [page, totalPages, change])
}
