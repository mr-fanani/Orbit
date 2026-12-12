import { ListChecks, CalendarDays, Tags, Flag, Columns3, Smartphone } from 'lucide-react'
const features = [
  [
    'Checklists',
    'Break a project into steps and see how many are done.',
    ListChecks,
    'Research · Draft · Review',
  ],
  [
    'Deadlines',
    'Set a date and an optional time. Catch overdue work at a glance.',
    CalendarDays,
    'Today · 4:00 PM',
  ],
  [
    'Categories',
    'Keep classwork, projects and personal tasks together.',
    Tags,
    'Personal · Education · Work',
  ],
  [
    'Priorities',
    'Pin a task or mark it high priority to keep it in sight.',
    Flag,
    'High · Medium · Low',
  ],
  [
    'List & Kanban',
    'Scan a list or drag a card between columns as you work.',
    Columns3,
    'To Do → In Progress → Completed',
  ],
  [
    'On mobile',
    'Add a task from the dock and check it off on the go.',
    Smartphone,
    'Overview · Tasks · Today',
  ],
] as const
export function Features() {
  return (
    <section id="features" className="section">
      <h2>Everything in its place.</h2>
      <div className="bento">
        {features.map(([title, desc, Icon, sample]) => (
          <article
            key={title}
            onPointerMove={(e) => {
              const el = e.currentTarget,
                r = el.getBoundingClientRect()
              el.style.setProperty('--x', e.clientX - r.left + 'px')
              el.style.setProperty('--y', e.clientY - r.top + 'px')
            }}
          >
            <div className="card stack">
              <Icon />
              <h3>{title}</h3>
              <p>{desc}</p>
              <em>{sample}</em>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
