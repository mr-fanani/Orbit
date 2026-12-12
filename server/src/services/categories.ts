import { db } from '../config/prisma'
import type { Context } from '../middleware/validate'
import type { CategoryInput } from 'shared'
import { once } from '../utils/idempotency'
const select = { id: true, name: true, color: true, icon: true, createdAt: true, updatedAt: true }
export const list = ({ userId }: Context) =>
  db.category.findMany({ where: { userId }, orderBy: { name: 'asc' }, select })
export const create = (c: Context, v: CategoryInput) =>
  once(
    c,
    '/categories',
    v,
    (tx) => tx.category.create({ data: { ...v, userId: c.userId }, select }),
    (tx, id) => tx.category.findFirst({ where: { id, userId: c.userId }, select }),
  )
export const edit = ({ id, userId }: Context, data: Partial<CategoryInput>) =>
  db.category.update({ where: { id, userId }, data, select })
export const remove = ({ id, userId }: Context) =>
  db.category.delete({ where: { id, userId }, select: { id: true } })
