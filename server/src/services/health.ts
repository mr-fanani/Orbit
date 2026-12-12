import { db } from '../config/prisma'
export async function health() {
  await db.$queryRaw`SELECT 1`
  return { status: 'ok' }
}
