import { test, expect } from '@playwright/test'
import { demo, tasks } from './helpers'
test('AC09–11 undo, restore and purge', async ({ page: p }) => {
  await demo(p)
  await tasks(p)
  const title = 'Plan team meeting'
  async function remove() {
    await p.locator('article').filter({ hasText: title }).getByLabel('Task actions').click()
    await p.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(p.getByText(title)).toHaveCount(0)
  }
  await remove()
  await p.getByText('Undo').click()
  await expect(p.getByText(title)).toBeVisible()
  await remove()
  await p.goto('/app/trash')
  await p.getByText('Restore').click()
  await expect(p.getByText('Trash is empty')).toBeVisible()
  await tasks(p)
  await remove()
  await p.goto('/app/trash')
  await p.getByText('Delete Permanently').click()
  await p.getByText('Cancel').click()
  await expect(p.getByText(title)).toBeVisible()
  await p.getByText('Empty Trash').click()
  await p.getByText('Confirm').click()
  await expect(p.getByText('Trash is empty')).toBeVisible()
})
