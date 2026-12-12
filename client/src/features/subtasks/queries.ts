import type { Task, Subtask } from 'shared'
export function completes(task: Task, item: Subtask) {
  return (
    task.status !== 'COMPLETED' &&
    !item.isCompleted &&
    task.subtasks.every((s) => s.id === item.id || s.isCompleted)
  )
}
