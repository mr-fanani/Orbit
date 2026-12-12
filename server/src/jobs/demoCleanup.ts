import { db } from '../config/prisma'
import { logger } from '../config/logger'
export const cleanup = (now = new Date()) =>
  db.user.deleteMany({ where: { isDemo: true, demoExpiresAt: { lte: now } } })
if (process.argv[1]?.match(/demoCleanup\.(ts|js)$/)) {
  const run = () =>
    cleanup()
      .then(({ count }) => logger.info({ count }, 'Demo cleanup'))
      .catch(() => logger.error('Demo cleanup failed'))
  void run()
  setInterval(run, 3600000)
}
