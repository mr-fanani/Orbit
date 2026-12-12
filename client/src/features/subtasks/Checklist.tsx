import { useState } from 'react'
import { subtask, type Task, type Subtask } from 'shared'
import { Pencil, Trash2, Plus, Check, X } from 'lucide-react'
import { completes } from './queries'
import { useWrite } from '../../lib/queryKeys'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Failure } from '../../components/common/Feedback'
import { Progress } from '../tasks/TaskRow'
export function Checklist({ task }: { task: Task }) {
  const [editing, set] = useState<Subtask>(),
    [draft, change] = useState(''),
    [offer, ask] = useState(false),
    [error, report] = useState('')
  const m = useWrite()
  function clear() {
    set(undefined)
    change('')
    report('')
  }
  return (
    <section>
      <div className="between">
        <h3>Subtasks</h3>
        <Progress task={task} />
      </div>
      {task.subtasks.map((s) => (
        <div className="line" key={s.id}>
          <label className="line grow">
            <input
              type="checkbox"
              checked={s.isCompleted}
              disabled={m.isPending}
              onChange={() =>
                m.send({
                  path: '/subtasks/' + s.id,
                  body: { isCompleted: !s.isCompleted },
                  after: () => {
                    if (completes(task, s)) ask(true)
                  },
                })
              }
            />
            {s.title}
          </label>
          <button
            aria-label="Edit subtask"
            onClick={() => {
              set(s)
              change(s.title)
            }}
          >
            <Pencil />
          </button>
          <button
            aria-label="Delete subtask"
            disabled={m.isPending}
            onClick={() => m.send({ path: '/subtasks/' + s.id, method: 'DELETE', after: clear })}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {(editing || task.subtasks.length < 50) && (
        <form
          className="line"
          onSubmit={(e) => {
            e.preventDefault()
            const result = subtask.safeParse({ title: draft })
            if (!result.success) {
              report(result.error.issues[0].message)
              return
            }
            m.send({
              path: editing ? '/subtasks/' + editing.id : '/tasks/' + task.id + '/subtasks',
              method: editing ? 'PATCH' : 'POST',
              body: { title: result.data.title },
              after: clear,
            })
          }}
        >
          <input
            aria-label="Subtask title"
            value={draft}
            placeholder="Add a subtask"
            onChange={(e) => change(e.target.value)}
          />
          <button disabled={m.isPending} aria-label="Save subtask">
            {editing ? <Check /> : <Plus />}
          </button>
          {editing && (
            <button type="button" aria-label="Cancel edit" onClick={clear}>
              <X />
            </button>
          )}
        </form>
      )}
      <small>{error}</small>
      <Failure error={m.error} retry={m.retry} />
      {offer && (
        <ConfirmDialog
          title="Complete the parent task?"
          close={() => ask(false)}
          pending={m.isPending}
          confirm={() =>
            m.send({
              path: '/tasks/' + task.id + '/status',
              body: { status: 'COMPLETED' },
              after: () => ask(false),
            })
          }
        />
      )}
    </section>
  )
}
