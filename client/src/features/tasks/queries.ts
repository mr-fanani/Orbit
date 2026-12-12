import type { Task, Status } from 'shared'
import { toast } from 'sonner'
import { useWrite } from '../../lib/queryKeys'
import { http } from '../../services/http'
import { refresh, cache } from '../../lib/queryClient'
export const names = { TODO: 'To Do', IN_PROGRESS: 'In Progress', COMPLETED: 'Completed' }
export const priorities = { HIGH: 'High', MEDIUM: 'Medium', LOW: 'Low', NONE: 'None' }
export function useTaskActions(task: Task) {
  const m = useWrite(),
    path = '/tasks/' + task.id
  function move(status: Status) {
    m.quick({
      path: path + '/status',
      body: { status },
      after: () => {
        void cache.resetQueries({
          predicate: (q) =>
            q.queryKey[3] === 'board' && [task.status, status].includes(q.queryKey[4] as Status),
        })
      },
    })
  }
  function pin() {
    m.quick({ path: path + '/pin', body: { isPinned: !task.isPinned } })
  }
  function undo() {
    http(path + '/restore', 'PATCH')
      .then(() => refresh())
      .catch((e) => toast.error(e.message, { action: { label: 'Retry', onClick: undo } }))
  }
  function remove() {
    m.quick({
      path,
      method: 'DELETE',
      after: () => toast('Task moved to Trash', { action: { label: 'Undo', onClick: undo } }),
    })
  }
  return { move, pin, remove, pending: m.isPending }
}
