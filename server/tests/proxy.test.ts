import request from 'supertest'
import { expect, test, vi } from 'vitest'

vi.stubEnv('AUTH_LIMIT', '1')
vi.stubEnv('APP_ORIGIN', 'https://app.example.com')
const { app } = await import('../src/app')
vi.unstubAllEnvs()

test('login limits follow the nearest non-loopback IP behind the local proxy', async () => {
  const login = (forwarded: string) =>
    request(app)
      .post('/api/v1/auth/login')
      .set('Origin', 'https://app.example.com')
      .set('X-Orbit-Request', '1')
      .set('X-Forwarded-For', forwarded)
      .send({})

  expect(app.get('trust proxy fn')('192.0.2.1')).toBe(false)
  await login('192.0.2.1').expect(422)
  await login('192.0.2.2, 192.0.2.1').expect(429)
  await login('192.0.2.2').expect(422)
})
