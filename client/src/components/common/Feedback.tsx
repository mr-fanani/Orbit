import { useEffect, useState, type ReactNode } from 'react'
import { HttpError } from '../../services/http'
export function Loading() {
  return <div role="status" aria-label="Loading" className="skeleton" />
}
export function Failure({ error, retry }: { error: Error | null; retry?: () => void }) {
  const until = error instanceof HttpError ? error.until : 0
  const [now, set] = useState(Date.now)
  useEffect(() => {
    if (until > Date.now()) {
      const t = setInterval(() => set(Date.now()), 500)
      return () => clearInterval(t)
    }
  }, [until])
  if (!error) return null
  return (
    <div role="alert" className="failure">
      {error.message}{' '}
      {retry && (
        <button type="button" disabled={until > now} onClick={retry}>
          Retry {until > now ? Math.ceil((until - now) / 1000) + 's' : ''}
        </button>
      )}
    </div>
  )
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>
}
