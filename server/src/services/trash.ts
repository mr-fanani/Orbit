import { db } from '../config/prisma'
import type { Context } from '../middleware/validate'
import { list } from './tasks'
export const trash = (c: Context, q: { page: number; limit: number }) =>
  list(c, { ...q, view: 'all' }, true)
export async function clear({ userId }: Context) {
  const { count } = await db.task.deleteMany({ where: { userId, deletedAt: { not: null } } })
  return { deletedCount: count }
}
