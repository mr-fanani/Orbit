import { test, expect } from '@playwright/test'
import { demo, tasks } from './helpers'
test('AC07–08,21 replay after response loss', async ({ page: p }) => {
  await demo(p)
  await tasks(p)
  await p.getByText('Add Task', { exact: true }).click()
  const title = p.getByRole('textbox', { name: /^Title/ })
  await title.fill('   ')
  await title.press('Enter')
  await expect(p.getByText(/Enter 1/)).toBeVisible()
  const keys: string[] = []
  await p.route('**/api/v1/tasks', async (route) => {
    keys.push(route.request().headers()['idempotency-key'])
    if (keys.length === 1) {
      await route.fetch()
      await route.abort()
    } else await route.continue()
  })
  await title.fill('Network exercise')
  await title.press('Enter')
  await p.getByText('Retry').click()
  await expect(p.getByRole('dialog')).toHaveCount(0)
  expect(keys).toHaveLength(2)
  expect(keys[1]).toBe(keys[0])
  await expect(p.getByText('Network exercise')).toHaveCount(1)
  const check = p.getByLabel('Complete Network exercise')
  await check.click()
  await expect(check).toBeChecked()
  await p.reload()
  await expect(check).toBeChecked()
  await check.click()
  await expect(check).not.toBeChecked()
})
test('AC12 drag and rollback', async ({ page: p }) => {
  await demo(p)
  await tasks(p)
  await p.getByRole('tab', { name: 'Kanban' }).click()
  const grip = p.getByLabel('Drag Practice presentation')
  async function drag(i: number) {
    const start = await grip.boundingBox(),
      end = await p.locator('.column').nth(i).boundingBox()
    await p.mouse.move(start!.x + 15, start!.y + 15)
    await p.mouse.down()
    await p.mouse.move(end!.x + 60, end!.y + 90, { steps: 20 })
    await p.mouse.up()
  }
  const card = p.locator('.column').nth(1).getByText('Practice presentation')
  await drag(1)
  await expect(card).toBeVisible()
  await expect(grip).toBeEnabled()
  await p.reload()
  await expect(card).toBeVisible()
  await p.route('**/status', (r) =>
    r.fulfill({ status: 500, json: { success: false, message: 'Test failure', errors: [] } }),
  )
  await drag(2)
  await expect(p.getByText('Retry')).toBeVisible()
  await expect(card).toBeVisible()
})
