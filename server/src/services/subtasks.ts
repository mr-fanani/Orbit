import { db } from '../config/prisma'
import type { Context } from '../middleware/validate'
import type { SubtaskInput } from 'shared'
import { once } from '../utils/idempotency'
import { fail, conflict } from '../utils/errors'
import { lockTask, get } from './tasks'
export async function list(c: Context) {
  return (await get(c)).subtasks
}
export function create(c: Context, v: SubtaskInput) {
  const { id: taskId, userId } = c
  return once(
    c,
    '/tasks/' + taskId + '/subtasks',
    v,
    async (tx) => {
      await lockTask(tx, c)
      const result = await tx.subtask.aggregate({
        where: { taskId },
        _count: true,
        _max: { position: true },
      })
      if (result._count >= 50) conflict()
      return tx.subtask.create({
        data: { ...v, taskId, position: (result._max.position ?? -1) + 1 },
      })
    },
    (tx, id) => tx.subtask.findFirst({ where: { taskId, id, task: { userId, deletedAt: null } } }),
  )
}
export function mutate(c: Context, data?: Partial<SubtaskInput>) {
  return db.$transaction(async (tx) => {
    const where = { id: c.id, task: { userId: c.userId, deletedAt: null } }
    const parent = (await tx.subtask.findFirst({ where, select: { taskId: true } })) ?? fail()
    await lockTask(tx, { ...c, id: parent.taskId })
    return data
      ? tx.subtask.update({ where, data })
      : tx.subtask.delete({ where, select: { id: true } })
  })
}
