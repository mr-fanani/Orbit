import { test, expect } from 'vitest'
import { api, key, account } from './setup'
test('categories', async () => {
  const { a } = await account(),
    url = api + '/categories'
  const cat = (
    await a.post(url).set(key()).send({ name: 'New', icon: 'Tag', color: '#abcdef' }).expect(201)
  ).body.data
  await a
    .patch(url + '/' + cat.id)
    .send({ name: 'work' })
    .expect(409)
  const t = (
    await a
      .post(api + '/tasks')
      .set(key())
      .send({ title: 'Note', categoryId: cat.id })
  ).body.data
  await a.delete(url + '/' + cat.id).expect(200)
  expect((await a.get(api + '/tasks/' + t.id)).body.data.categoryId).toBeNull()
})
