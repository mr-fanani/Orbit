import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { randomUUID } from 'node:crypto'
import { env } from './config/env'
import { csrf } from './middleware/csrf'
import { timezone } from './middleware/timezone'
import { errorHandler } from './middleware/errorHandler'
import { api } from './routes'
import { fail } from './utils/errors'
export const app = express()
// server.ts listens on 127.0.0.1 behind the local reverse proxy.
app.set('trust proxy', 'loopback')
app.use((_req, res, next) => {
  res.locals.requestId = randomUUID()
  res.set({ 'Cache-Control': 'no-store', 'X-Request-ID': res.locals.requestId })
  next()
})
app.use(
  helmet(),
  cors({
    origin: env.APP_ORIGIN,
    credentials: true,
    exposedHeaders: ['Retry-After'],
    allowedHeaders: ['Content-Type', 'X-Timezone', 'X-Orbit-Request', 'Idempotency-Key'],
  }),
  express.json({ limit: '128kb' }),
  cookieParser(),
)
app.use('/api/v1', csrf, timezone, api)
app.use(() => fail())
app.use(errorHandler)
