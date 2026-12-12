import { useState, useEffect } from 'react'
import type { Task } from 'shared'
import { Sheet } from '../../components/ui/Sheet'
import { Button } from '../../components/ui/Button'
import { Failure, Loading } from '../../components/common/Feedback'
import { useRead } from '../../lib/queryKeys'
import { refresh } from '../../lib/queryClient'
import { HttpError } from '../../services/http'
import { TaskForm } from './TaskForm'
import { Metadata } from './TaskRow'
import { Checklist } from '../subtasks/Checklist'
import { names } from './queries'
export function TaskDrawer({ id, close }: { id: string; close: () => void }) {
  const q = useRead<Task>('/tasks/' + encodeURIComponent(id)),
    t = q.data?.data
  const [edit, set] = useState(false)
  useEffect(() => {
    if (q.error instanceof HttpError && q.error.status === 404) {
      close()
      void refresh()
    }
  }, [q.error, close])
  return (
    <Sheet title="Task details" close={close}>
      {q.error ? (
        <Failure error={q.error} retry={q.refetch} />
      ) : !t ? (
        <Loading />
      ) : (
        <div className="stack">
          <h2>{t.title}</h2>
          <p className="whitespace-pre-wrap">{t.description || 'No description'}</p>
          <Metadata task={t} showProgress={false} />
          <p>
            {names[t.status]} · {t.isPinned ? 'Pinned' : 'Not pinned'}
          </p>
          <Button onClick={() => set(true)}>Edit Task</Button>
          <Checklist task={t} />
          {Object.entries({
            Created: t.createdAt,
            Updated: t.updatedAt,
            Completed: t.completedAt,
          }).map(([k, v]) => (
            <p key={k}>
              {k} · {v ? new Date(v).toLocaleString('en-US') : '—'}
            </p>
          ))}
          {edit && <TaskForm task={t} close={() => set(false)} />}
        </div>
      )}
    </Sheet>
  )
}
