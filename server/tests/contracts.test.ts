import { test, expect } from 'vitest'
import { api, db, agent, account, key } from './setup'
import { cleanup } from '../src/jobs/demoCleanup'
import { verify } from '../src/utils/jwt'
import { register, createTask } from 'shared'
import { localClock } from '../src/utils/localClock'
test('AC13–14 literal search, filters and stable pages', async () => {
  const { a, userId } = await account()
  const categoryId = (await a.get(api + '/categories')).body.data[0].id
  const dueDate = new Date('2030-01-01')
  await db.task.createMany({
    data: Array.from({ length: 21 }, (_, i) => ({
      userId,
      categoryId,
      title: 'Page ' + i,
      description: i === 1 ? 'Some %_text' : null,
      priority: 'HIGH' as const,
      isPinned: i === 1,
      dueDate: i === 5 ? null : dueDate,
    })),
  })
  const page = async (n: number) =>
    (
      await a
        .get(api + '/tasks')
        .query({ sortBy: 'dueDate', page: n })
        .expect(200)
    ).body
  const first = await page(1),
    last = await page(2)
  expect(first.data).toHaveLength(20)
  expect(last.data).toHaveLength(1)
  expect(first.data[0].isPinned).toBe(true)
  expect(last.data[0].dueDate).toBeNull()
  expect(new Set([...first.data, ...last.data].map((t) => t.id)).size).toBe(21)
  expect((await page(3)).data).toEqual([])
  const filter = {
    search: '%_TEXT',
    dueDate: '2030-01-01',
    categoryId,
    status: 'TODO',
    pinned: 'true',
    priority: 'HIGH',
  }
  expect((await a.get(api + '/tasks').query(filter)).body.data).toEqual([first.data[0]])
  expect((await a.get(api + '/tasks').query({ ...filter, pinned: 'false' })).body.meta.total).toBe(
    0,
  )
})
test('AT03 and AC23 JWT duration and cross-device revocation', async () => {
  const { a, credentials, cookie } = await account()
  const b = agent()
  const long = (await b.post(api + '/auth/login').send({ ...credentials, rememberMe: true }))
    .headers['set-cookie'][0]
  for (const [i, c] of [cookie, long].entries()) {
    const claims = verify(c.split(';')[0].split('=')[1])!
    expect(claims.exp! - claims.iat!).toBe((i ? 30 : 1) * 86400)
  }
  await a.post(api + '/auth/logout').expect(200)
  await b.get(api + '/auth/me').expect(401)
})
test('AT04, AT10 demo expiry and retained Trash', async () => {
  const { a, userId } = await account()
  const t = await db.task.create({
    data: { userId, title: 'Old', deletedAt: new Date(Date.now() - 90 * 86400000) },
  })
  const b = agent()
  const id = (await b.post(api + '/auth/demo').expect(201)).body.data.user.id
  await b
    .patch(api + '/auth/profile')
    .send({ name: 'Changed' })
    .expect(403)
  await db.user.update({ where: { id }, data: { demoExpiresAt: new Date(0) } })
  await b.get(api + '/auth/me').expect(401)
  await cleanup()
  await cleanup()
  expect(await db.user.findUnique({ where: { id } })).toBeNull()
  expect(await db.task.count({ where: { userId: id } })).toBe(0)
  await a.patch(api + '/tasks/' + t.id + '/restore').expect(200)
})
test('AC16, AT09 and AT11 validation and category removal in Trash', async () => {
  const { a } = await account()
  const categoryId = (await a.get(api + '/categories')).body.data[0].id
  const create = () => a.post(api + '/tasks').set(key())
  await create().send({ title: 'x', userId: 'foreign' }).expect(422)
  await create().send({ title: 'x', dueTime: '09:00' }).expect(422)
  await create()
    .send({ title: 'x', description: 'x'.repeat(132000) })
    .expect(413)
  await create().set('Content-Type', 'application/json').send('{').expect(400)
  const id = (await create().send({ title: 'x', categoryId })).body.data.id
  await a.delete(api + '/tasks/' + id).expect(200)
  await a.delete(api + '/categories/' + categoryId).expect(200)
  expect((await a.patch(api + '/tasks/' + id + '/restore')).body.data.categoryId).toBeNull()
})
test('Unicode limits and local day boundaries including DST', () => {
  expect(createTask.safeParse({ title: '😀'.repeat(150) }).success).toBe(true)
  const password = '😀'.repeat(19)
  expect(
    register.safeParse({
      email: 'valid@example.org',
      name: 'Home',
      password,
      confirmPassword: password,
    }).success,
  ).toBe(false)
  const instant = new Date('2026-03-08T07:00:00Z')
  expect(localClock('America/New_York', instant).time).toBe('03:00:00')
  expect(localClock('America/Los_Angeles', instant).date).toBe('2026-03-07')
})
