import { useDroppable, useDraggable } from '@dnd-kit/core'
import { GripVertical } from 'lucide-react'
import type { Status, Task, Page } from 'shared'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useSpace } from '../../types/ui'
import { http } from '../../services/http'
import { queryKey } from '../../lib/queryKeys'
import { useTaskParams } from '../../hooks/useTaskParams'
import { Failure, Loading, Empty } from '../../components/common/Feedback'
import { names } from './queries'
import { TaskRow } from './TaskRow'
function Card({ task, locked }: { task: Task; locked: boolean }) {
  const { setNodeRef, attributes, listeners, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
    disabled: locked,
  })
  return (
    <div
      ref={setNodeRef}
      className="tile"
      style={{
        transform: transform
          ? 'translate3d(' + transform.x + 'px,' + transform.y + 'px,0)'
          : undefined,
        zIndex: isDragging ? 3 : 1,
      }}
    >
      <button
        className="grip"
        disabled={locked}
        {...attributes}
        {...listeners}
        aria-label={'Drag ' + task.title}
      >
        <GripVertical />
      </button>
      <TaskRow task={task} disabled={locked} />
    </div>
  )
}
export function KanbanColumn({ status, locked }: { status: Status; locked?: string }) {
  const { query } = useTaskParams(),
    { user, zone } = useSpace()
  query.delete('page')
  query.set('status', status)
  query.set('limit', '20')
  const path = '/tasks?' + query
  const { isOver, setNodeRef } = useDroppable({ id: status })
  const q = useInfiniteQuery({
    queryKey: [...queryKey(user.id, zone, 'board'), status, path],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }): Promise<Page<Task>> =>
      http<Task[]>(path + '&page=' + pageParam, 'GET', undefined, undefined, signal),
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
  })
  const tasks = q.data?.pages.flatMap((p) => p.data)
  return (
    <section ref={setNodeRef} className={'column ' + (isOver ? 'over' : '')}>
      <h3>
        {names[status]} <em>{q.data?.pages[0].meta.total}</em>
      </h3>
      {q.error ? (
        <Failure error={q.error} retry={() => q.refetch()} />
      ) : !tasks ? (
        <Loading />
      ) : !tasks.length ? (
        <Empty>No tasks</Empty>
      ) : (
        tasks.map((t) => <Card key={t.id} task={t} locked={locked === t.id} />)
      )}
      {q.hasNextPage && (
        <button disabled={q.isFetchingNextPage} onClick={() => q.fetchNextPage()}>
          Load More
        </button>
      )}
    </section>
  )
}
