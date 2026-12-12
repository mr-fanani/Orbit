import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef, Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { User, Category } from 'shared'
import { Space, useSpace } from '../../types/ui'
import { http } from '../../services/http'
import { useLocalClock } from '../../hooks/useLocalClock'
import { Sidebar } from './Sidebar'
import { MobileDock } from './MobileDock'
import { Loading, Failure } from '../common/Feedback'
import { lazy } from 'react'
const TaskForm = lazy(() =>
  import('../../features/tasks/TaskForm').then((m) => ({ default: m.TaskForm })),
)
const TaskDrawer = lazy(() =>
  import('../../features/tasks/TaskDrawer').then((m) => ({ default: m.TaskDrawer })),
)
import { Plus } from 'lucide-react'
import { Button } from '../ui/Button'
import { queryKey } from '../../lib/queryKeys'
export function AddButton() {
  return (
    <Button className="primary" onClick={useSpace().add}>
      <Plus />
      Add Task
    </Button>
  )
}
export default function AppShell({ user }: { user: User }) {
  const zone = useLocalClock(),
    loc = useLocation(),
    navigate = useNavigate()
  const [compact, toggle] = useState(false),
    [adding, set] = useState(false)
  const categories = useQuery({
    queryKey: queryKey(user.id, zone, '/categories'),
    queryFn: ({ signal }) => http<Category[]>('/categories', 'GET', undefined, undefined, signal),
  })
  const task = new URLSearchParams(loc.search).get('task')
  const initial = useRef(true)
  useEffect(() => {
    if (initial.current && task) {
      const base = new URL(location.href)
      base.searchParams.delete('task')
      history.replaceState(history.state, '', base)
      navigate(loc.pathname + loc.search, { state: { detail: true } })
    }
    initial.current = false
  }, [loc, task, navigate])
  function open(id: string) {
    const params = new URLSearchParams(loc.search)
    params.set('task', id)
    navigate(
      { search: params.toString() },
      { state: { detail: true }, replace: Boolean(task), preventScrollReset: true },
    )
  }
  if (categories.error && !categories.data)
    return <Failure error={categories.error} retry={categories.refetch} />
  if (!categories.data) return <Loading />
  return (
    <Space.Provider
      value={{ user, categories: categories.data.data, zone, open, add: () => set(true) }}
    >
      <div className={'shell ' + (compact ? 'compact' : '')}>
        <aside>
          <Sidebar toggle={() => toggle(!compact)} />
        </aside>
        <main className="workspace">
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </main>
        <MobileDock />
        <Suspense fallback={<Loading />}>
          {adding && <TaskForm close={() => set(false)} />}
          {task && <TaskDrawer key={task} id={task} close={() => navigate(-1)} />}
        </Suspense>
      </div>
    </Space.Provider>
  )
}
