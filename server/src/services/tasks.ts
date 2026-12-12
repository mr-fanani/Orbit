import { db, type Tx } from '../config/prisma'
import type { Context } from '../middleware/validate'
import { createTask, fields, type Filters, type UpdateTask, z } from 'shared'

import { meta } from '../utils/pagination'
import { fail, conflict } from '../utils/errors'
import { clauses } from '../utils/taskFilters'
import { once } from '../utils/idempotency'
import { overdue, completion, type Clock } from '../utils/localClock'
import { Prisma } from '@prisma/client'
const select = {
  id: true,
  title: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  status: true,
  priority: true,
  dueDate: true,
  dueTime: true,
  categoryId: true,
  isPinned: true,
  completedAt: true,
  deletedAt: true,
  subtasks: { orderBy: [{ position: 'asc' }, { id: 'asc' }] },
} satisfies Prisma.TaskSelect
type Row = Prisma.TaskGetPayload<{ select: typeof select }>
export function dto(t: Row, c: Clock) {
  const data = {
    ...t,
    dueDate: t.dueDate?.toISOString().slice(0, 10) ?? null,
    dueTime: t.dueTime?.toISOString().slice(11, 16) ?? null,
  }
  return { ...data, isOverdue: overdue(data, c) }
}

function storage(v: z.infer<typeof fields>, c: Context, previous?: Date | null) {
  return {
    ...v,
    dueDate: v.dueDate ? new Date(v.dueDate) : null,
    dueTime: v.dueTime ? new Date('1970-01-01T' + v.dueTime + ':00Z') : null,
    completedAt: completion(v.status, c.clock.now, previous),
  }
}
async function category(tx: Tx, userId: string, id?: string | null, lock = false) {
  if (!id || id === 'uncategorized') return
  const found = await tx.$queryRaw<
    { id: string }[]
  >`SELECT id FROM categories WHERE user_id=${userId} AND id=${id} ${lock ? Prisma.sql`FOR SHARE` : Prisma.empty}`
  if (!found.length) fail(404, 'Select an available category.', 'categoryId')
}
export async function lockTask(tx: Tx, { userId, id }: Context, trash = false) {
  const [t] = await tx.$queryRaw<
    { id: string; deleted_at: Date | null }[]
  >`SELECT id,deleted_at FROM tasks WHERE user_id=${userId} AND id=${id} FOR UPDATE`
  if (!t || (!trash && t.deleted_at)) fail()
  if (trash && !t.deleted_at) conflict()
}
export async function page(tx: Tx, c: Context, q: Filters, trash = false) {
  const { userId, clock } = c
  await category(tx, userId, q.categoryId)
  const { where, order } = clauses(userId, q, clock, trash)
  const [count] = await tx.$queryRaw<
    { total: bigint }[]
  >`SELECT COUNT(*) total FROM tasks WHERE ${where}`
  const info = meta(q, Number(count.total))
  if (q.page > info.totalPages) return { info, items: [] }
  const ids = await tx.$queryRaw<
    { id: string }[]
  >`SELECT id FROM tasks WHERE ${where} ORDER BY ${order} LIMIT ${BigInt(q.limit)} OFFSET ${BigInt((q.page - 1) * q.limit)}`
  const rows = await tx.task.findMany({
    where: { userId, id: { in: ids.map((i) => i.id) } },
    select,
  })
  const byId = new Map(rows.map((r) => [r.id, r]))
  return { info, items: ids.map((i) => dto(byId.get(i.id)!, clock)) }
}
export const list = (c: Context, q: Filters, trash = false) =>
  db.$transaction(async (tx) => {
    const { items, info } = await page(tx, c, q, trash)
    c.res.locals.meta = info
    return items
  })
const active = (tx: Tx, userId: string, id: string) =>
  tx.task.findFirst({ where: { id, userId, deletedAt: null }, select })
export async function get(c: Context) {
  return dto((await active(db, c.userId, c.id)) ?? fail(), c.clock)
}
export async function create(c: Context, v: z.infer<typeof createTask>) {
  const { userId } = c
  const row = await once(
    c,
    '/tasks',
    v,
    async (tx) => {
      await category(tx, userId, v.categoryId, true)
      const { subtasks, ...data } = v
      return tx.task.create({
        data: {
          userId,
          ...storage(data, c),
          subtasks: { create: subtasks.map((s, position) => ({ ...s, position })) },
        },
        select,
      })
    },
    (tx, id) => active(tx, userId, id),
  )
  return dto(row, c.clock)
}
export function mutate(
  c: Context,
  v: UpdateTask,
  mode: 'edit' | 'delete' | 'restore' | 'permanent' = 'edit',
) {
  return db.$transaction(async (tx) => {
    const { id, userId, clock } = c
    const trash = mode === 'restore' || mode === 'permanent'
    await lockTask(tx, c, trash)
    const where = { id, userId, deletedAt: trash ? { not: null } : null }
    if (mode === 'permanent') return tx.task.delete({ where, select: { id: true } })
    if (mode !== 'edit')
      return dto(
        await tx.task.update({ where, data: { deletedAt: trash ? null : clock.now }, select }),
        clock,
      )
    const old = dto((await active(tx, userId, id)) ?? fail(), clock)
    const { subtasks: _subs, ...merged } = createTask.parse({
      ...fields.strip().parse(old),
      ...v,
      ...(v.dueDate === null && v.dueTime === undefined ? { dueTime: null } : {}),
    })
    await category(tx, userId, merged.categoryId, true)
    return dto(
      await tx.task.update({ where, data: storage(merged, c, old.completedAt), select }),
      clock,
    )
  })
}
