import { test, expect } from 'vitest'
import { api, key, account } from './setup'
test('tasks', async () => {
  const { a } = await account(),
    url = api + '/tasks',
    k = key()
  const create = () =>
    a.post(url).set(k).send({ title: '  Test %_ ', dueDate: '2025-01-01', dueTime: '09:00' })
  const r = await Promise.all([create(), create()])
  expect(r.map((x) => x.status).sort()).toEqual([200, 201])
  const t = r[0].body.data
  expect(t).toMatchObject({ title: 'Test %_', dueTime: '09:00', isOverdue: true })
  const path = url + '/' + t.id
  const done = () =>
    a
      .patch(path + '/status')
      .send({ status: 'COMPLETED' })
      .expect(200)
  expect((await done()).body.data.completedAt).toEqual((await done()).body.data.completedAt)
  expect((await a.patch(path).send({ status: 'TODO', dueDate: null })).body.data).toMatchObject({
    dueTime: null,
    completedAt: null,
  })
  await a.post(url).set(key()).send({ title: ' ', dueTime: '09:00' }).expect(422)
  await a.get(url + '?page=1&page=2').expect(422)
  await a.get(url).set('X-Timezone', 'Bad/Zone').expect(422)
  await a.delete(path).set('X-Orbit-Request', '0').expect(403)
  expect((await a.get(url).query({ search: '%_' })).body.meta.total).toBe(1)
  await a.delete(path).expect(200)
  await a.delete(path + '/permanent').expect(200)
  await create().expect(409)
})
