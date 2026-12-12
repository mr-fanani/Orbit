import { test, expect } from 'vitest'
import { api, key, account } from './setup'
test('isolation', async () => {
  const { a } = await account(),
    { a: b } = await account()
  const category = (await a.get(api + '/categories')).body.data[0]
  const t = (
    await a
      .post(api + '/tasks')
      .set(key())
      .send({ title: 'Private', categoryId: category.id, subtasks: [{ title: 'Secret' }] })
      .expect(201)
  ).body.data
  const url = api + '/tasks/' + t.id
  await b.get(url).expect(404)
  await b.patch(url).send({ title: 'Change' }).expect(404)
  await b.delete(api + '/categories/' + category.id).expect(404)
  await b.delete(api + '/subtasks/' + t.subtasks[0].id).expect(404)
  await a.delete(url).expect(200)
  await b.delete(url + '/permanent').expect(404)
  expect((await b.delete(api + '/trash')).body.data.deletedCount).toBe(0)
  expect((await a.get(api + '/trash')).body.data).toHaveLength(1)
})
