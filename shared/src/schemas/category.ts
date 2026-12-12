import { z } from 'zod'
import { chars, nonempty } from './response'
export const icons = ['User', 'GraduationCap', 'Briefcase', 'Code', 'Tag'] as const
export const category = z
  .object({ name: chars(1, 40), color: z.string().regex(/^#[a-fA-F0-9]{6}$/), icon: z.enum(icons) })
  .strict()
export const patchCategory = category.partial().refine(nonempty)
