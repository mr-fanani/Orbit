import { test, expect } from 'vitest'
import { api, agent } from './setup'
test('health', async () => {
  expect(
    (
      await agent()
        .get(api + '/health')
        .expect(200)
    ).body.data.status,
  ).toBe('ok')
})
