import { test, expect } from 'vitest'
import { api, account, db } from './setup'
test('dashboard', async () => {
  const { a, userId } = await account()
  expect((await a.get(api + '/dashboard')).body.data.dailyProgress).toBeNull()
  const dueDate = new Date(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date()),
  )
  await db.task.createMany({
    data: Array.from({ length: 9 }, (_, i) => ({
      userId,
      title: String(i),
      dueDate,
      deletedAt: i === 8 ? new Date() : null,
      ...(i < 3 ? { status: 'COMPLETED' as const, completedAt: new Date() } : {}),
    })),
  })
  const result = (await a.get(api + '/dashboard').expect(200)).body.data
  expect(result.dailyProgress).toBe(37.5)
  expect(result.today).toHaveLength(5)
})
