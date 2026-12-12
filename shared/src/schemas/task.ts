import { z } from 'zod'
import { id, chars, nonempty } from './response'
import { subtask } from './subtask'
export const status = z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED'])
export const priority = z.enum(['HIGH', 'MEDIUM', 'LOW', 'NONE'])
export const date = z
  .string()
  .date()
  .refine((v) => v >= '1000-01-01')
export const fields = z
  .object({
    title: chars(1, 150),
    description: chars(0, 5000)
      .transform((v) => v || null)
      .nullable()
      .default(null),
    dueDate: date.nullable().default(null),
    dueTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .nullable()
      .default(null),
    categoryId: id.nullable().default(null),
    status: status.default('TODO'),
    priority: priority.default('NONE'),
    isPinned: z.boolean().default(false),
  })
  .strict()
export const createTask = fields
  .extend({ subtasks: z.array(subtask).max(50).default([]) })
  .refine((v) => !v.dueTime || v.dueDate !== null, {
    path: ['dueTime'],
    message: 'Choose a date first.',
  })
export const patchTask = fields.partial().refine(nonempty)
