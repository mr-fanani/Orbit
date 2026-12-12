import { lazy, Suspense } from 'react'
import type { Task, Meta } from 'shared'
import { format, parseISO } from 'date-fns'
import { useRead } from '../../lib/queryKeys'
import { useTaskParams, usePageFallback } from '../../hooks/useTaskParams'
import { Empty, Failure, Loading } from '../../components/common/Feedback'
import { Tabs } from '../../components/ui/Tabs'
import { AddButton } from '../../components/layout/AppShell'
import { TaskRow } from './TaskRow'
import { TaskFilters } from './TaskFilters'
const KanbanBoard = lazy(() => import('./KanbanBoard'))
export function Pages({ meta }: { meta: Meta }) {
  const { change } = useTaskParams()
  return meta.totalPages > 1 ? (
    <div className="end">
      <button disabled={meta.page <= 1} onClick={() => change('page', String(meta.page - 1))}>
        Previous
      </button>
      {meta.page} / {meta.totalPages}
      <button
        disabled={meta.page >= meta.totalPages}
        onClick={() => change('page', String(meta.page + 1))}
      >
        Next
      </button>
    </div>
  ) : null
}
export function TaskList({
  view,
  title,
  category,
}: {
  view?: string
  title: string
  category?: string
}) {
  const { params, change, query } = useTaskParams()
  const all = !view && !category,
    board = all && params.get('mode') === 'kanban'
  if (view) query.set('view', view)
  if (category) query.set('categoryId', category)
  const result = useRead<Task[]>('/tasks?' + query, !board)
  usePageFallback(board ? undefined : result.data?.meta.totalPages)
  return (
    <div className="stack">
      <header className="between">
        <h1>{params.get('view') === 'highPriority' && all ? 'High Priority' : title}</h1>
        <AddButton />
      </header>
      {all && <Tabs value={board ? 'kanban' : 'list'} change={(v) => change('mode', v)} />}
      <TaskFilters category={category} />
      {board ? (
        <Suspense fallback={<Loading />}>
          <KanbanBoard />
        </Suspense>
      ) : result.error ? (
        <Failure error={result.error} retry={result.refetch} />
      ) : !result.data ? (
        <Loading />
      ) : (
        <>
          <div className="card rows">
            {result.data.data.length ? (
              result.data.data.map((t, i, rows) => (
                <div key={t.id}>
                  {view === 'upcoming' && t.dueDate !== rows[i - 1]?.dueDate && (
                    <h3>{format(parseISO(t.dueDate!), 'EEEE, MMMM d')}</h3>
                  )}
                  <TaskRow task={t} />
                </div>
              ))
            ) : (
              <Empty>No tasks found</Empty>
            )}
          </div>
          <Pages meta={result.data.meta} />
        </>
      )}
    </div>
  )
}
