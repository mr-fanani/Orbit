import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { Session } from 'shared'
import { http } from '../services/http'
import { Loading, Failure } from '../components/common/Feedback'
import AppShell from '../components/layout/AppShell'
export default function RequireSession() {
  const session = useQuery({
    queryKey: ['session'],
    queryFn: ({ signal }) => http<Session>('/auth/me', 'GET', undefined, undefined, signal),
    gcTime: 0,
    refetchOnMount: 'always',
  })
  useEffect(() => {
    function hide() {
      document.body.style.visibility = 'hidden'
    }
    function show(e: PageTransitionEvent) {
      if (e.persisted) location.reload()
    }
    window.addEventListener('pagehide', hide)
    window.addEventListener('pageshow', show)
    return () => {
      window.removeEventListener('pagehide', hide)
      window.removeEventListener('pageshow', show)
    }
  }, [])
  if (session.error) return <Failure error={session.error} retry={session.refetch} />
  if (!session.data) return <Loading />
  return <AppShell key={session.data.data.user.id} user={session.data.data.user} />
}
