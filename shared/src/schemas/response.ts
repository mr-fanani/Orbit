import { z } from 'zod'
export const id = z
  .string()
  .max(30)
  .regex(/^c[a-z0-9]{24}$/)
export const chars = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine(
      (v) => [...v].length >= min && [...v].length <= max,
      'Enter ' + min + '–' + max + ' characters.',
    )
export const nonempty = (obj: object) => Object.keys(obj).length > 0
export const failure = z
  .object({
    success: z.literal(false),
    message: z.string(),
    errors: z.array(z.object({ field: z.string(), message: z.string() })),
  })
  .strict()
