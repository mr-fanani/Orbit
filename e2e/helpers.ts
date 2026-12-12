import { expect, type Page } from '@playwright/test'
export async function demo(p: Page) {
  await p.goto('/')
  await p.getByRole('button', { name: 'Try Demo' }).first().click()
  await expect(p.getByText('37.5%')).toBeVisible()
}
export async function add(p: Page, name: string) {
  await p.getByRole('button', { name: 'Add Task', exact: true }).first().click()
  const title = p.getByLabel('Title', { exact: true })
  await expect(title).toBeFocused()
  await title.fill(name)
  await title.press('Enter')
  await expect(p.getByRole('dialog')).toHaveCount(0)
}
export async function tasks(p: Page) {
  await p.goto('/app/tasks')
  await expect(p.getByRole('heading', { name: 'All Tasks' })).toBeVisible()
}
