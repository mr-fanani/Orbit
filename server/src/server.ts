import { app } from './app'
import { db } from './config/prisma'
import { env } from './config/env'
import { logger } from './config/logger'
const server = app.listen(env.PORT, '127.0.0.1', () => logger.info({ port: env.PORT }, 'Orbit API'))
for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => server.close(() => db.$disconnect()))
