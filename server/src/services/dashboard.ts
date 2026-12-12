import type { Context } from '../middleware/validate'
import { db } from '../config/prisma'
import { page } from './tasks'
import type { Filters } from 'shared'
export const dashboard = (c: Context) =>
  db.$transaction(async (tx) => {
    const top = (view: Filters['view']) => page(tx, c, { page: 1, limit: 5, view })
    const today = await top('today'),
      todayTotal = today.info.total
    const todayCompleted = await tx.task.count({
      where: {
        userId: c.userId,
        dueDate: new Date(c.clock.date),
        deletedAt: null,
        status: 'COMPLETED',
      },
    })
    return {
      todayTotal,
      todayCompleted,
      dailyProgress: todayTotal ? Math.round((1000 * todayCompleted) / todayTotal) / 10 : null,
      overdueTotal: (await top('overdue')).info.total,
      today: today.items,
      highPriority: (await top('highPriority')).items,
      upcoming: (await top('upcoming')).items,
    }
  })
