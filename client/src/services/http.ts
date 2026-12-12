import { failure, type Ok, type Meta } from 'shared'
import { reset } from '../lib/queryClient'
export function zone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}
export class HttpError extends Error {
  constructor(
    message: string,
    public status = 0,
    public fields: { field: string; message: string }[] = [],
    public until = 0,
  ) {
    super(message)
  }
}
export const channel =
  typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('orbit-session')
export function leave(path: string, broadcast = false) {
  reset()
  if (broadcast) channel?.postMessage('logout')
  location.replace(path)
}
if (channel)
  channel.onmessage = () => {
    if (location.pathname.startsWith('/app')) leave('/login')
  }
export async function http<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  key?: string,
  signal?: AbortSignal,
) {
  const headers: Record<string, string> = { 'X-Timezone': zone(), 'X-Orbit-Request': '1' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (key) headers['Idempotency-Key'] = key
  const timeout = AbortSignal.timeout(20000)
  const response = await fetch('/api/v1' + path, {
    method,
    headers,
    body: JSON.stringify(body),
    credentials: 'include',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  if (!response.ok) {
    if (response.status === 401 && location.pathname.startsWith('/app') && path !== '/auth/logout')
      leave('/login')
    const result = failure.safeParse(await response.json().catch(() => null))
    throw new HttpError(
      result.data?.message || 'Could not reach Orbit.',
      response.status,
      result.data?.errors,
      Date.now() + 1000 * Number(response.headers.get('Retry-After')),
    )
  }
  return (await response.json()) as Ok<T> & { meta: Meta }
}
