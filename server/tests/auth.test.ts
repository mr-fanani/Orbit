import { test, expect } from 'vitest'
import { api, agent, account } from './setup'
test('auth', async () => {
  const { a, credentials } = await account()
  const b = agent()
  expect((await a.get(api + '/categories')).body.data).toHaveLength(5)
  await b
    .post(api + '/auth/login')
    .send({ ...credentials, password: 'incorrect' })
    .expect(401)
  await b
    .post(api + '/auth/login')
    .send({ ...credentials, rememberMe: true })
    .expect(200)
  await a
    .patch(api + '/auth/profile')
    .send({ name: 'New Name' })
    .expect(200)
  await a
    .patch(api + '/auth/password')
    .send({
      currentPassword: credentials.password,
      newPassword: 'changed123',
      confirmPassword: 'changed123',
    })
    .expect(200)
  await b.get(api + '/auth/me').expect(401)
  await a
    .post(api + '/auth/login')
    .send({ ...credentials, password: 'changed123' })
    .expect(200)
  await a.post(api + '/auth/logout').expect(200)
  await a.get(api + '/auth/me').expect(401)
})
