import { z } from 'zod'
import { chars } from './response'
const password = z.string().refine((v) => {
  const n = new TextEncoder().encode(v).length
  return n >= 8 && n <= 72
}, 'Use 8–72 UTF-8 bytes.')
const email = z.string().trim().toLowerCase().max(254).email()
export const profile = z.object({ name: chars(2, 80) }).strict()
export const login = z.object({ email, password, rememberMe: z.boolean().default(false) }).strict()
const mismatch = { path: ['confirmPassword'], message: 'Passwords must match.' }
export const register = profile
  .extend({ email, password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, mismatch)
export const changePassword = z
  .object({ currentPassword: password, newPassword: password, confirmPassword: z.string() })
  .strict()
  .refine((v) => v.newPassword === v.confirmPassword, mismatch)
