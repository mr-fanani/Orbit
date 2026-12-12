import type { Dashboard } from 'shared'
import { CalendarDays, CircleCheckBig, Clock3 } from 'lucide-react'
export function OverviewCards({
  data,
}: {
  data: Pick<Dashboard, 'todayTotal' | 'todayCompleted' | 'overdueTotal' | 'dailyProgress'>
}) {
  return (
    <div className="stats">
      {(
        [
          ['Due Today', data.todayTotal, CalendarDays, 'accent'],
          ['Completed', data.todayCompleted, CircleCheckBig, 'success'],
          ['Overdue', data.overdueTotal, Clock3, 'HIGH'],
        ] as const
      ).map(([name, n, Icon, color]) => (
        <section className="card stat" key={name}>
          <div className="line">
            <Icon className={color} />
            {name}
          </div>
          <strong>{n}</strong>
        </section>
      ))}
      <section className="card stat daily">
        <div>
          Daily Progress
          <strong>{data.dailyProgress === null ? '—' : data.dailyProgress + '%'}</strong>
        </div>
        <div
          className="ring"
          style={{
            background:
              'conic-gradient(var(--accent) ' + (data.dailyProgress ?? 0) + '%,var(--border) 0)',
          }}
        />
      </section>
    </div>
  )
}
