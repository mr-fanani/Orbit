import { useQuery, useMutation } from '@tanstack/react-query'
import { useRef } from 'react'
import { toast } from 'sonner'
import { http, HttpError } from '../services/http'
import { useSpace } from '../types/ui'
import { refresh } from './queryClient'
export const queryKey = (user: string, zone: string, path: string) => ['private', user, zone, path]
export function useRead<T>(path: string, enabled = true) {
  const { user, zone } = useSpace()
  return useQuery({
    queryKey: queryKey(user.id, zone, path),
    queryFn: ({ signal }) => http<T>(path, 'GET', undefined, undefined, signal),
    enabled,
  })
}
export type Write = {
  path: string
  method?: string
  body?: unknown
  after?: (data: unknown) => void
}
export function useWrite() {
  const key = useRef({ hash: '', value: '' }),
    busy = useRef(false)
  const mutation = useMutation({
    mutationFn: async ({ path, method = 'PATCH', body }: Write) => {
      const hash = JSON.stringify([path, body])
      if (method === 'POST' && hash !== key.current.hash)
        key.current = { hash, value: crypto.randomUUID() }
      const result = await http<unknown>(
        path,
        method,
        body,
        method === 'POST' ? key.current.value : undefined,
      )
      key.current.hash = ''
      return result.data
    },
    onSuccess: (data, v) => {
      v.after?.(data)
      void refresh()
    },
    onError: (e) => {
      if (e instanceof HttpError && [404, 409].includes(e.status)) void refresh()
    },
    onSettled: () => {
      busy.current = false
    },
  })
  function send(v: Write) {
    if (busy.current) return
    busy.current = true
    mutation.mutate(v)
  }
  function retry() {
    if (mutation.variables) {
      const v = mutation.variables
      if (v.method === 'POST') send(v)
      else void refresh().then(() => send(v))
    }
  }
  function quick(v: Write) {
    if (busy.current) return
    busy.current = true
    mutation.mutate(v, {
      onError: (e) => {
        toast.error(e.message, {
          action: { label: 'Retry', onClick: () => void refresh().then(() => quick(v)) },
        })
      },
    })
  }
  return { ...mutation, send, retry, quick }
}
