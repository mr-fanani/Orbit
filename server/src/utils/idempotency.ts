import { createHash } from 'node:crypto'
import { db, type Tx } from '../config/prisma'
import { conflict } from './errors'
import type { Context } from '../middleware/validate'
export async function once<T extends { id: string }>(
  c: Context,
  path: string,
  value: unknown,
  create: (tx: Tx) => Promise<T>,
  read: (tx: Tx, id: string) => Promise<T | null>,
) {
  const { userId, key: requestKey } = c
  const operation = 'POST /api/v1' + path
  // Strict Zod object schemas emit the keys in schema order.
  const payloadHash = createHash('sha256')
    .update(operation + '\n' + JSON.stringify(value))
    .digest('hex')
  async function replay(tx: Tx) {
    const saved = await tx.creationKey.findUnique({
      where: { userId_requestKey: { userId, requestKey } },
    })
    if (!saved) return null
    if (saved.payloadHash !== payloadHash) return conflict()
    const result = await read(tx, saved.resourceId)
    if (!result) return conflict()
    c.res.status(200)
    return result
  }
  try {
    return await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id=${userId} FOR UPDATE`
      const past = await replay(tx)
      if (past) return past
      const result = await create(tx)
      await tx.creationKey.create({
        data: { operation, userId, requestKey, payloadHash, resourceId: result.id },
      })
      return result
    })
  } catch (error) {
    if ((error as { code?: string }).code === 'P2002') {
      const past = await db.$transaction(replay)
      if (past) return past
    }
    throw error
  }
}
