import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { ArrowUpRight, CalendarDays, Flag, CalendarRange } from 'lucide-react'
import { useSpace } from '../types/ui'
import { AddButton } from '../components/layout/AppShell'
import { Loading, Failure, Empty } from '../components/common/Feedback'
import { useDashboard } from '../features/dashboard/queries'
import { OverviewCards } from '../features/dashboard/OverviewCards'
import { TaskRow } from '../features/tasks/TaskRow'
export default function Overview() {
  const { user } = useSpace(),
    q = useDashboard(),
    d = q.data?.data
  if (q.error) return <Failure error={q.error} retry={q.refetch} />
  if (!d) return <Loading />
  const now = new Date()
  return (
    <div className="stack dashboard">
      <header className="between">
        <div>
          <h1>
            Good {now.getHours() < 12 ? 'morning' : now.getHours() < 18 ? 'afternoon' : 'evening'},{' '}
            {user.name.split(' ')[0]}
          </h1>
          <p>{format(now, 'EEEE, MMMM d, yyyy')}</p>
        </div>
        <AddButton />
      </header>
      <OverviewCards data={d} />
      <div className="overviewGrid">
        {(
          [
            ["Today's Tasks", d.today, 'today', CalendarDays],
            ['High Priority', d.highPriority, 'tasks?view=highPriority', Flag],
            ['Upcoming Deadlines', d.upcoming, 'upcoming', CalendarRange],
          ] as const
        ).map(([title, tasks, url, Icon]) => (
          <section className="card rows" key={url}>
            <div className="between">
              <h3 className="line">
                <Icon className={url.startsWith('tasks') ? 'HIGH' : 'accent'} />
                {title}
              </h3>
              <Link className="line" to={'/app/' + url}>
                View All
                <ArrowUpRight />
              </Link>
            </div>
            {tasks.length ? (
              tasks.map((t) => <TaskRow key={t.id} task={t} />)
            ) : (
              <Empty>
                {url === 'today' ? (
                  <>
                    No tasks scheduled for today
                    <AddButton />
                  </>
                ) : (
                  'No tasks'
                )}
              </Empty>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
