import { refresh } from '../../lib/queryClient'
import { useForm, useFieldArray } from 'react-hook-form'
import { createTask, fields, type Task, type CreateTask } from 'shared'
import { toast } from 'sonner'
import { Trash2, Plus } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Failure } from '../../components/common/Feedback'
import { useSpace } from '../../types/ui'
import { useWrite } from '../../lib/queryKeys'
import { HttpError } from '../../services/http'
import { names, priorities } from './queries'
export function TaskForm({ task, close }: { task?: Task; close: () => void }) {
  const { categories, open } = useSpace(),
    m = useWrite()
  const original = task ? fields.strip().parse(task) : undefined
  const {
    control,
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
    setValue,
  } = useForm<CreateTask>({
    defaultValues: original ?? { title: '', status: 'TODO', priority: 'NONE', subtasks: [] },
  })
  const items = useFieldArray({ control, name: 'subtasks' })
  function error(key: keyof CreateTask) {
    return (
      <small>
        {errors[key]?.message ||
          (m.error instanceof HttpError && m.error.fields.find((i) => i.field === key)?.message)}
      </small>
    )
  }
  const submit = handleSubmit((draft) => {
    clearErrors()
    const parsed = createTask.safeParse(draft)
    if (!parsed.success) {
      parsed.error.issues.forEach((i, j) =>
        setError(i.path.join('.') as keyof CreateTask, { message: i.message }, { shouldFocus: !j }),
      )
      return
    }
    const { subtasks, ...data } = parsed.data
    const changes = Object.fromEntries(
      Object.entries(data).filter(([k, v]) => original?.[k as keyof typeof original] !== v),
    )
    if (task && !Object.keys(changes).length) {
      close()
      return
    }
    m.send({
      path: task ? '/tasks/' + task.id : '/tasks',
      method: task ? 'PATCH' : 'POST',
      body: task ? changes : { ...data, subtasks },
      after: (result) => {
        close()
        toast.success(task ? 'Task updated' : 'Task created', {
          action: { label: 'Open', onClick: () => open((result as Task).id) },
        })
      },
    })
  })
  return (
    <Modal title={task ? 'Edit Task' : 'Add Task'} close={close}>
      <form className="stack" noValidate onSubmit={submit}>
        <label>
          Title
          <input
            aria-label="Title"
            aria-invalid={!!errors.title}
            data-focus
            placeholder="What needs to be done?"
            {...register('title')}
          />
          {error('title')}
        </label>
        <label>
          Description
          <textarea rows={3} {...register('description')} />
          {error('description')}
        </label>
        <div className="pair">
          <label>
            Due date
            <input
              type="date"
              {...register('dueDate', {
                setValueAs: (v) => v || null,
                onChange: (e) => {
                  if (!e.target.value) setValue('dueTime', null)
                },
              })}
            />
            {error('dueDate')}
          </label>
          <label>
            Due time
            <input type="time" {...register('dueTime', { setValueAs: (v) => v || null })} />
            {error('dueTime')}
          </label>
        </div>
        <div className="pair">
          <label>
            Priority
            <select {...register('priority')}>
              {Object.entries(priorities).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select {...register('status')}>
              {Object.entries(names).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Category
          <select {...register('categoryId', { setValueAs: (v) => v || null })}>
            <option value="">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {error('categoryId')}
        </label>
        <label className="line">
          <input type="checkbox" {...register('isPinned')} />
          Pin task
        </label>
        {!task && (
          <div>
            {items.fields.map((f, i) => (
              <div key={f.id}>
                <div className="line">
                  <input
                    type="checkbox"
                    aria-label="Subtask completed"
                    {...register(`subtasks.${i}.isCompleted`)}
                  />
                  <input aria-label="Subtask title" {...register(`subtasks.${i}.title`)} />
                  <button type="button" aria-label="Remove subtask" onClick={() => items.remove(i)}>
                    <Trash2 />
                  </button>
                </div>
                <small>{errors.subtasks?.[i]?.title?.message}</small>
              </div>
            ))}
            <button
              type="button"
              disabled={items.fields.length >= 50}
              onClick={() => items.append({ title: '' })}
            >
              <Plus />
              Add subtask
            </button>
          </div>
        )}
        <Failure
          error={m.error}
          retry={
            task
              ? async () => {
                  await refresh()
                  await submit()
                }
              : submit
          }
        />
        <div className="end">
          <Button type="button" onClick={close}>
            Cancel
          </Button>
          <Button pending={m.isPending} className="primary">
            {task ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
