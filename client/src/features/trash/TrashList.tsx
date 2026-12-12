import { useState } from 'react'
import { useTaskParams, usePageFallback } from '../../hooks/useTaskParams'
import { useWrite } from '../../lib/queryKeys'
import { Failure, Loading, Empty } from '../../components/common/Feedback'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Pages } from '../tasks/TaskList'
import { useTrash } from './queries'
export function TrashList() {
  const { params } = useTaskParams(),
    q = useTrash(params.get('page') || '1'),
    m = useWrite()
  const [path, set] = useState('')
  usePageFallback(q.data?.meta.totalPages)
  if (q.error) return <Failure error={q.error} retry={q.refetch} />
  if (!q.data) return <Loading />
  return (
    <div className="stack">
      <header className="between">
        <h1>Trash</h1>
        <button className="danger" disabled={!q.data.meta.total} onClick={() => set('/trash')}>
          Empty Trash
        </button>
      </header>
      <Failure error={m.error} retry={m.retry} />
      <div className="card rows">
        {q.data.data.length ? (
          q.data.data.map((t) => (
            <div key={t.id} className="between">
              <h3>{t.title}</h3>
              <div className="line wrap">
                <button
                  disabled={m.isPending}
                  onClick={() => m.send({ path: '/tasks/' + t.id + '/restore' })}
                >
                  Restore
                </button>
                <button className="danger" onClick={() => set('/tasks/' + t.id + '/permanent')}>
                  Delete Permanently
                </button>
              </div>
            </div>
          ))
        ) : (
          <Empty>Trash is empty</Empty>
        )}
      </div>
      <Pages meta={q.data.meta} />
      {path && (
        <ConfirmDialog
          title={
            path === '/trash'
              ? 'Permanently delete all tasks in Trash?'
              : 'Delete this task permanently?'
          }
          close={() => set('')}
          pending={m.isPending}
          confirm={() => {
            set('')
            m.send({ path, method: 'DELETE' })
          }}
        />
      )}
    </div>
  )
}
