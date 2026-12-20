import request from 'supertest'
import { app } from '../src/app'
import { db } from '../src/config/prisma'
import { env } from '../src/config/env'
import { afterEach } from 'vitest'
import { randomUUID } from 'node:crypto'
if (env.NODE_ENV !== 'test') throw Error('Test database required')
const ids: string[] = []
export function agent() {
  return request
    .agent(app)
    .set('Origin', env.APP_ORIGIN[0])
    .set('X-Orbit-Request', '1')
    .set('X-Timezone', 'Asia/Jakarta')
}
export const api = '/api/v1'
export const key = () => ({ 'Idempotency-Key': randomUUID() })
export async function account() {
  const a = agent(),
    email = randomUUID() + '@example.org',
    password = 'test-pass123'
  const r = await a
    .post(api + '/auth/register')
    .send({ name: 'Test Account', email, password, confirmPassword: password })
    .expect(201)
  ids.push(r.body.data.id)
  await a.get(api + '/auth/me').expect(401)
  const credentials = { email, password }
  const login = await a
    .post(api + '/auth/login')
    .send(credentials)
    .expect(200)
  return { a, credentials, userId: r.body.data.id, cookie: login.headers['set-cookie'][0] }
}
afterEach(async () => {
  await db.user.deleteMany({ where: { id: { in: ids.splice(0) } } })
  await db.$disconnect()
})
export { db }
