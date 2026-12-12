import { rateLimit } from 'express-rate-limit'
import { env } from '../config/env'
export const limiter = rateLimit({
  windowMs: 900000,
  limit: env.AUTH_LIMIT,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please wait.', errors: [] },
})
