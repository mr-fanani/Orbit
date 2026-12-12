import { db } from '../src/config/prisma'
import { env } from '../src/config/env'
import { localClock } from '../src/utils/localClock'
import { createDemo } from '../src/services/auth'
async function seed() {
  if (env.NODE_ENV === 'production') throw Error('Development seed only')
  const email = 'seed@demo.invalid'
  const now = new Date()
  await db.user.deleteMany({ where: { email, isDemo: true, demoExpiresAt: { lte: now } } })
  if (!(await db.user.findUnique({ where: { email } })))
    await createDemo(localClock(Intl.DateTimeFormat().resolvedOptions().timeZone), email)
}
seed().finally(() => db.$disconnect())
