import { test, expect } from 'vitest'
import { localClock, overdue } from '../src/utils/localClock'
test('wall clock boundaries', () => {
  const task = { dueDate: '2026-01-01', dueTime: '09:00', status: 'TODO', deletedAt: null }
  const check = (
    time: string,
    t: typeof task | (Omit<typeof task, 'dueTime'> & { dueTime: null }) = task,
  ) => overdue(t, localClock('Asia/Jakarta', new Date('2026-01-01T' + time + 'Z')))
  expect(check('02:00:00')).toBe(false)
  expect(check('02:00:01')).toBe(true)
  expect(check('17:00:00', { ...task, dueTime: null })).toBe(true)
  expect(check('17:00:00', { ...task, status: 'COMPLETED' })).toBe(false)
})
