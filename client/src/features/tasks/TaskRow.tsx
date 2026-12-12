import type { Task, Status } from 'shared'
import { Flag, Pin, Ellipsis, CalendarDays, ListChecks, Trash2, Pencil } from 'lucide-react'
import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { useSpace } from '../../types/ui'
import { Modal } from '../../components/ui/Modal'
import { lazy } from 'react'
const TaskForm = lazy(() => import('./TaskForm').then((m) => ({ default: m.TaskForm })))
import { names, priorities, useTaskActions } from './queries'
export function Progress({ task }: { task: Task }) {
  const total = task.subtasks.length,
    done = task.subtasks.filter((s) => s.isCompleted).length
  return total ? (
    <span className="line">
      <ListChecks />
      {done}/{total} · {Math.round((100 * done) / total)}%
    </span>
  ) : null
}
export function Metadata({ task: t, showProgress = true }: { task: Task; showProgress?: boolean }) {
  const cat = useSpace().categories.find((c) => c.id === t.categoryId)
  return (
    <div className="meta">
      {showProgress && <Progress task={t} />}
      <span style={{ color: cat?.color }}>{cat?.name ?? 'Uncategorized'}</span>
      <span className={t.priority}>
        <Flag />
        {priorities[t.priority]}
      </span>
      <span className={t.isOverdue ? 'HIGH' : ''}>
        <CalendarDays />
        {t.dueDate ? format(parseISO(t.dueDate), 'MMM d, yyyy') : 'No deadline'} {t.dueTime}
      </span>
    </div>
  )
}
export function TaskRow({ task: t, disabled = false }: { task: Task; disabled?: boolean }) {
  const { open } = useSpace(),
    { move, pin, remove, pending } = useTaskActions(t)
  const [mode, set] = useState(''),
    close = () => set('')
  const done = t.status === 'COMPLETED'
  return (
    <article className={'task ' + (done ? 'done' : '')}>
      <label className="check">
        <input
          type="checkbox"
          disabled={pending || disabled}
          checked={done}
          aria-label={'Complete ' + t.title}
          onChange={() => move(done ? 'TODO' : 'COMPLETED')}
        />
      </label>
      <div className="taskBody">
        <button className="taskTitle" onClick={() => open(t.id)}>
          {t.title}
        </button>
        <Metadata task={t} />
      </div>
      <button
        aria-label={t.isPinned ? 'Unpin' : 'Pin'}
        className={t.isPinned ? 'accent' : ''}
        onClick={pin}
        disabled={pending || disabled}
      >
        <Pin fill={t.isPinned ? 'currentColor' : 'none'} />
      </button>
      <button aria-label="Task actions" disabled={pending || disabled} onClick={() => set('menu')}>
        <Ellipsis />
      </button>
      {mode === 'menu' && (
        <Modal title="Task actions" close={close}>
          <div className="stack">
            <label>
              Status
              <select
                value={t.status}
                onChange={(e) => {
                  move(e.target.value as Status)
                  close()
                }}
              >
                {Object.entries(names).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={() => set('edit')}>
              <Pencil />
              Edit Task
            </button>
            <button
              className="danger"
              onClick={() => {
                remove()
                close()
              }}
            >
              <Trash2 />
              Delete
            </button>
          </div>
        </Modal>
      )}
      {mode === 'edit' && <TaskForm task={t} close={close} />}
    </article>
  )
}
