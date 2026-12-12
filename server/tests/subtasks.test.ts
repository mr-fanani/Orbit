import { test, expect } from 'vitest'
import { api, key, account } from './setup'
test('subtasks', async () => {
  const { a } = await account()
  const t = (
    await a
      .post(api + '/tasks')
      .set(key())
      .send({ title: 'Parent', subtasks: Array(49).fill({ title: 'Step' }) })
  ).body.data
  const url = api + '/tasks/' + t.id + '/subtasks'
  const results = await Promise.all(
    [1, 2].map((i) =>
      a
        .post(url)
        .set(key())
        .send({ title: String(i) }),
    ),
  )
  expect(results.map((r) => r.status).sort()).toEqual([201, 409])
  expect((await a.get(url)).body.data).toHaveLength(50)
})
