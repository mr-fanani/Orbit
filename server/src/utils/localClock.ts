import type { Status } from 'shared'
export function completion(status: Status, now: Date, previous?: Date | null) {
  return status === 'COMPLETED' ? (previous ?? now) : null
}
export function localClock(zone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(now)
  const p = Object.fromEntries(parts.map((i) => [i.type, i.value]))
  return {
    now,
    date: p.year + '-' + p.month + '-' + p.day,
    time: [p.hour, p.minute, p.second].join(':'),
  }
}
export type Clock = ReturnType<typeof localClock>
export function overdue(
  t: { status: string; dueDate: string | null; dueTime: string | null; deletedAt: unknown },
  c: Clock,
) {
  return Boolean(
    !t.deletedAt &&
    t.status !== 'COMPLETED' &&
    t.dueDate &&
    (t.dueDate < c.date || (t.dueDate === c.date && t.dueTime && t.dueTime + ':00' < c.time)),
  )
}
