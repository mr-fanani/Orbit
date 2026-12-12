import { z } from 'zod'
import { id, chars } from './response'
import { date, status, priority } from './task'
const positive = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().safe().int())
export const pagination = z
  .object({ page: positive.default('1'), limit: positive.pipe(z.number().max(100)).default('20') })
  .strict()
export const filters = pagination.extend({
  view: z.enum(['all', 'today', 'upcoming', 'overdue', 'completed', 'highPriority']).default('all'),
  search: chars(0, 150).optional(),
  status: status.optional(),
  priority: priority.optional(),
  categoryId: id.or(z.literal('uncategorized')).optional(),
  pinned: z.enum(['true', 'false']).optional(),
  dueDate: date.optional(),
  sortBy: z.enum(['createdAt', 'dueDate', 'priority', 'title', 'completedAt']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
})
export type Filters = z.infer<typeof filters>
