import request from 'supertest'
import { expect, test, vi } from 'vitest'

const frontend = 'https://app.example.com'
const local = 'http://localhost:5173'
vi.stubEnv('APP_ORIGIN', local + ', ' + frontend + '/')
const { app } = await import('../src/app')
vi.unstubAllEnvs()

const login = '/api/v1/auth/login'
test.each([frontend, local])('allows login from %s through CORS and CSRF', async (origin) => {
  await request(app)
    .options(login)
    .set('Origin', origin)
    .set('Access-Control-Request-Method', 'POST')
    .expect('Access-Control-Allow-Origin', origin)
    .expect(204)
  await request(app)
    .post(login)
    .set('Origin', origin)
    .set('X-Orbit-Request', '1')
    .send({})
    .expect(422)
})

test('rejects untrusted origins and missing request headers', async () => {
  const response = await request(app)
    .post(login)
    .set('Origin', frontend + '.invalid')
    .set('X-Orbit-Request', '1')
    .send({})
    .expect(403)
  expect(response.headers['access-control-allow-origin']).toBeUndefined()
  await request(app).post(login).set('Origin', frontend).send({}).expect(403)
})
