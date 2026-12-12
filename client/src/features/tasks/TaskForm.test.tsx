// @vitest-environment jsdom
import { test, expect, vi } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClientProvider } from '@tanstack/react-query'
import { cache } from '../../lib/queryClient'
import { Space, type Workspace } from '../../types/ui'
import { TaskForm } from './TaskForm'
test('focus, validation, pending and retained title', async () => {
  const user = userEvent.setup()
  let reject!: (reason: Error) => void
  const send = vi.fn(
    () =>
      new Promise((_resolve, r) => {
        reject = r
      }),
  )
  vi.stubGlobal('fetch', send)
  try {
    render(
      <QueryClientProvider client={cache}>
        <Space.Provider value={{ categories: [] } as unknown as Workspace}>
          <TaskForm close={vi.fn()} />
        </Space.Provider>
      </QueryClientProvider>,
    )
    const title = screen.getByLabelText('Title') as HTMLInputElement
    expect(document.activeElement).toBe(title)
    await user.keyboard('   {Enter}')
    await screen.findByText(/Enter 1/)
    await user.clear(title)
    await user.type(title, 'Read chapter{Enter}{Enter}')
    expect(send).toHaveBeenCalledTimes(1)
    reject(new Error('Offline'))
    await screen.findByText('Retry')
    expect(title.value).toBe('Read chapter')
  } finally {
    cleanup()
    vi.unstubAllGlobals()
  }
})
