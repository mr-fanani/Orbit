import { test, expect } from 'vitest'
import { api, key, account } from './setup'
test('trash', async () => {
  const { a } = await account()
  const path =
    api +
    '/tasks/' +
    (
      await a
        .post(api + '/tasks')
        .set(key())
        .send({ title: 'one', status: 'COMPLETED', subtasks: [{ title: 'sub' }] })
    ).body.data.id
  await a.patch(path + '/restore').expect(409)
  const deleted = (await a.delete(path)).body.data
  const restored = (await a.patch(path + '/restore')).body.data
  expect(restored.completedAt).toBe(deleted.completedAt)
  expect(restored.subtasks).toEqual(deleted.subtasks)
  await a.delete(path)
  expect((await a.delete(api + '/trash')).body.data.deletedCount).toBe(1)
})
