import { test, expect } from '@playwright/test'
import { demo, tasks } from './helpers'
test('AC13,15–18 search, pin, categories and checklist', async ({ page: p }) => {
  await demo(p)
  await p.goto('/app/settings')
  await p.getByLabel('Category name').fill('Reading')
  await p.getByText('Add Category').click()
  await p.getByLabel('Edit Reading').click()
  await p.getByLabel('Category name').fill('Writing')
  await p.getByText('Save Category').click()
  await p.getByLabel('Delete Writing').click()
  await expect(p.getByLabel('Delete Writing')).toHaveCount(0)
  await tasks(p)
  await p.getByLabel('Search tasks').fill('portfolio')
  await expect(p.locator('article')).toHaveCount(1)
  await p.getByText('Update portfolio').click()
  await p.getByLabel('Write descriptions').click()
  await expect(p.getByText('Complete the parent task?')).toBeVisible()
  await p.getByText('Cancel').click()
  await expect(p.getByLabel('Write descriptions')).toBeChecked()
  await p.goBack()
  await p.getByText('Clear').click()
  await expect(p.locator('article')).toHaveCount(11)
  await p
    .locator('article')
    .filter({ hasText: 'Plan team meeting' })
    .getByLabel('Pin', { exact: true })
    .click()
  await expect(
    p.locator('article').filter({ hasText: 'Plan team meeting' }).getByLabel('Unpin'),
  ).toBeVisible()
  await p.reload()
  await expect(p.locator('article').nth(1).getByLabel('Unpin')).toBeVisible()
})
test('AC17 five steps and explicit parent confirmation', async ({ page: p }) => {
  await demo(p)
  await tasks(p)
  await p.getByText('Add Task', { exact: true }).click()
  await p.getByLabel('Title', { exact: true }).fill('Five steps')
  for (let i = 1; i <= 5; i++) {
    await p.getByText('Add subtask', { exact: true }).click()
    await p
      .getByLabel('Subtask title')
      .last()
      .fill('Step ' + i)
  }
  await p.getByText('Create Task').click()
  await p.getByText('Five steps', { exact: true }).click()
  for (let i = 1; i <= 5; i++) {
    const item = p.getByLabel('Step ' + i)
    await item.click()
    if (i < 5) await expect(item).toBeChecked()
    if (i === 3) await expect(p.getByRole('dialog').getByText(/60%/)).toBeVisible()
  }
  await expect(p.getByText('Complete the parent task?')).toBeVisible()
  await p.getByText('Confirm', { exact: true }).click()
  await expect(p.getByText(/Completed .*Not pinned/)).toBeVisible()
})
test('AT07 independent Kanban pagination and menu', async ({ page: p }) => {
  await demo(p)
  for (const status of ['TODO', 'IN_PROGRESS']) {
    for (let i = 0; i < 21; i++) {
      const resp = await p.request.post('/api/v1/tasks', {
        headers: {
          Origin: 'http://localhost:5174',
          'X-Timezone': 'Asia/Jakarta',
          'X-Orbit-Request': '1',
          'Idempotency-Key': crypto.randomUUID(),
        },
        data: { status, title: status + ' ' + i },
      })
      expect(resp.status()).toBe(201)
    }
  }
  await tasks(p)
  await p.getByRole('tab', { name: 'Kanban' }).click()
  const columns = p.locator('.column')
  await columns.first().getByText('Load More').click()
  await expect(columns.first().locator('article')).toHaveCount(28)
  await expect(columns.nth(1).locator('article')).toHaveCount(20)
  const row = columns.first().locator('article').filter({ hasText: 'TODO 20' })
  await row.getByLabel('Task actions').press('Enter')
  await p.getByRole('dialog').getByLabel('Status').selectOption('IN_PROGRESS')
  await expect(columns.nth(1).getByRole('heading')).toContainText('23')
  await columns.nth(1).getByText('Load More').click()
  await expect(columns.nth(1).getByText('TODO 20', { exact: true })).toBeVisible()
  await p.reload()
  await expect(columns.nth(1).getByRole('heading')).toContainText('23')
  await columns.nth(1).getByText('Load More').click()
  await expect(columns.nth(1).getByText('TODO 20', { exact: true })).toBeVisible()
})
