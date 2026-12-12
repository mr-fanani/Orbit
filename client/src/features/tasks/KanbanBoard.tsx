import { DndContext, PointerSensor, useSensor, useSensors, pointerWithin } from '@dnd-kit/core'
import { useState } from 'react'
import type { Task, Page, Status } from 'shared'
import type { InfiniteData } from '@tanstack/react-query'
import { cache, refresh } from '../../lib/queryClient'
import { queryKey } from '../../lib/queryKeys'
import { http } from '../../services/http'
import { useSpace } from '../../types/ui'
import { useTaskParams } from '../../hooks/useTaskParams'
import { names } from './queries'
import { KanbanColumn } from './KanbanColumn'
import { Failure } from '../../components/common/Feedback'
type Board = InfiniteData<Page<Task>>
export function relocate(old: Board, task: Task, to: Status, incoming: boolean): Board {
  return {
    ...old,
    pages: old.pages.map((p, i) => ({
      ...p,
      meta: { ...p.meta, total: p.meta.total + (incoming ? 1 : -1) },
      data: incoming
        ? i === 0
          ? [{ ...task, status: to }, ...p.data]
          : p.data
        : p.data.filter((t) => t.id !== task.id),
    })),
  }
}
export default function KanbanBoard() {
  const { params } = useTaskParams(),
    { user, zone } = useSpace()
  const [locked, lock] = useState<string>(),
    [error, set] = useState<{ error: Error; retry: () => void }>()
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))
  async function move(task: Task, to: Status) {
    if (locked || task.status === to) return
    lock(task.id)
    set(undefined)
    const queryKeyPrefix = queryKey(user.id, zone, 'board')
    const affected = {
      queryKey: queryKeyPrefix,
      predicate: (q: { queryKey: readonly unknown[] }) =>
        [task.status, to].includes(q.queryKey[4] as Status),
    }
    await cache.cancelQueries(affected)
    const snapshot = cache.getQueriesData<Board>(affected)
    for (const [k, v] of snapshot) if (v) cache.setQueryData(k, relocate(v, task, to, k[4] === to))
    try {
      await http('/tasks/' + task.id + '/status', 'PATCH', { status: to })
      await cache.resetQueries(affected)
      await refresh()
    } catch (e) {
      for (const [k, v] of snapshot) cache.setQueryData(k, v)
      set({
        error: e as Error,
        retry: async () => {
          try {
            await refresh()
            const fresh = await http<Task>('/tasks/' + task.id)
            if (fresh.data.status === task.status) void move(fresh.data, to)
            else set(undefined)
          } catch (e) {
            set((old) => old && { ...old, error: e as Error })
          }
        },
      })
    } finally {
      lock(undefined)
    }
  }
  return (
    <>
      <Failure error={error?.error ?? null} retry={error?.retry} />
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragEnd={({ active, over }) => {
          if (over) void move(active.data.current!.task, over.id as Status)
        }}
      >
        <div className="board">
          {(Object.keys(names) as Status[])
            .filter((s) => !params.get('status') || params.get('status') === s)
            .map((s) => (
              <KanbanColumn key={s} status={s} locked={locked} />
            ))}
        </div>
      </DndContext>
    </>
  )
}
