import { test, expect } from 'vitest'
import type { Task, Page } from 'shared'
import { relocate } from './KanbanBoard'
test('drag keeps rollback snapshot immutable', () => {
  const task = { id: 'sample', status: 'TODO' } as Task
  const page = { data: [task], meta: { total: 1 } } as Page<Task>
  const old = { pages: [page], pageParams: [1] }
  expect(relocate(old, task, 'COMPLETED', false).pages[0].data).toHaveLength(0)
  expect(old.pages[0].data[0].status).toBe('TODO')
  expect(old.pages[0].meta.total).toBe(1)
})
