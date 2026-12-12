import { z } from 'zod'
import { chars, nonempty } from './response'
export const subtask = z
  .object({ title: chars(1, 150), isCompleted: z.boolean().default(false) })
  .strict()
export const patchSubtask = subtask.partial().refine(nonempty)
