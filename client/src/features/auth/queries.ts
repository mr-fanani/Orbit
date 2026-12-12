import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { http } from '../../services/http'
import { reset } from '../../lib/queryClient'
export function useAuth() {
  const navigate = useNavigate()
  return useMutation({
    mutationFn: ({ kind, body }: { kind: string; body?: unknown }) =>
      http('/auth/' + kind, 'POST', body),
    onSuccess: (_, v) => {
      reset()
      navigate(v.kind === 'register' ? '/login' : '/app', { replace: true })
    },
  })
}
