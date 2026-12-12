import { test, expect } from '@playwright/test'
import { demo, tasks, add } from './helpers'
for (const width of [360, 390, 768, 1440])
  test('AC04–06,22 CRUD ' + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: 844 })
    await demo(p)
    if (width === 390) await p.screenshot({ path: 'docs/screenshots/mobile.png' })
    const fit = async () =>
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      ).toBeTruthy()
    await fit()
    await tasks(p)
    await add(p, 'Read chapter 4')
    await p.reload()
    await p.getByText('Read chapter 4', { exact: true }).click()
    await p.getByRole('button', { name: 'Edit Task' }).click()
    await fit()
    await p.getByLabel('Title', { exact: true }).fill('Read chapter 5')
    await p.getByLabel('Due date', { exact: true }).fill('2030-12-12')
    await p.getByRole('button', { name: 'Save Changes' }).click()
    await expect(p.getByRole('heading', { name: 'Read chapter 5' })).toBeVisible()
    await p.reload()
    await expect(p.getByRole('heading', { name: 'Read chapter 5' })).toBeVisible()
    await p.goBack()
    await expect(p.getByRole('dialog')).toHaveCount(0)
    await fit()
    const row = p.locator('article').filter({ hasText: 'Read chapter 5' })
    await row.getByLabel('Task actions').click()
    await p.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(row).toHaveCount(0)
    await fit()
  })
