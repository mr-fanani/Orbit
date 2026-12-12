import { Prisma as P } from '@prisma/client'
import type { Filters } from 'shared'
import type { Clock } from './localClock'
const sql = P.sql
export function clauses(userId: string, q: Filters, c: Clock, trash = false) {
  const predicates = [sql`user_id=${userId}`]
  if (trash)
    return {
      where: sql`user_id=${userId} AND deleted_at IS NOT NULL`,
      order: sql`deleted_at DESC,id ASC`,
    }
  predicates.push(sql`deleted_at IS NULL`)
  if (['highPriority', 'upcoming', 'overdue'].includes(q.view))
    predicates.push(sql`status!='COMPLETED'`)
  if (q.view === 'highPriority') predicates.push(sql`priority='HIGH'`)
  if (q.view === 'completed') predicates.push(sql`status='COMPLETED'`)
  if (q.view === 'today') predicates.push(sql`due_date=${c.date}`)
  if (q.view === 'upcoming') predicates.push(sql`due_date>${c.date}`)
  if (q.view === 'overdue')
    predicates.push(sql`(due_date<${c.date} OR (due_date=${c.date} AND due_time<${c.time}))`)
  if (q.status) predicates.push(sql`status=${q.status}`)
  if (q.priority) predicates.push(sql`priority=${q.priority}`)
  if (q.dueDate) predicates.push(sql`due_date=${q.dueDate}`)
  if (q.pinned) predicates.push(sql`is_pinned=${q.pinned === 'true'}`)
  if (q.categoryId)
    predicates.push(
      q.categoryId === 'uncategorized'
        ? sql`category_id IS NULL`
        : sql`category_id=${q.categoryId}`,
    )
  if (q.search)
    predicates.push(sql`(LOCATE(${q.search}, title)>0 OR LOCATE(${q.search},description)>0)`)
  const sort =
    q.sortBy ??
    (q.view === 'all' ? 'createdAt' : q.view === 'completed' ? 'completedAt' : 'dueDate')
  const dir =
    (q.order ?? (['title', 'dueDate'].includes(sort) ? 'asc' : 'desc')) === 'asc'
      ? sql`ASC`
      : sql`DESC`
  const ordering = {
    createdAt: sql`created_at ${dir}`,
    completedAt: sql`completed_at ${dir}`,
    title: sql`title ${dir}`,
    priority: sql`FIELD(priority,'NONE','LOW','MEDIUM','HIGH') ${dir}`,
    dueDate: sql`due_date IS NULL,due_date ${dir},due_time IS NULL,due_time ${dir}`,
  }[sort]
  return {
    where: P.join(predicates, ' AND '),
    order: sql`${q.view === 'upcoming' ? sql`due_date ASC,` : P.empty} is_pinned DESC,${ordering},id ASC`,
  }
}
