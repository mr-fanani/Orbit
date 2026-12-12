import type { RequestHandler, Response } from 'express'
import { z, id } from 'shared'
import type { Clock } from '../utils/localClock'
import type { User } from '@prisma/client'
export type Context = {
  userId: string
  user: Omit<User, 'passwordHash' | 'tokenVersion'>
  tokenVersion: number
  clock: Clock
  expiresAt: Date
  id: string
  key: string
  res: Response
}
export const empty = z.object({}).strict()
export function endpoint<T>(
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  action: (c: Context, v: T) => Promise<unknown>,
  status = 200,
  key = false,
): RequestHandler {
  return async (req, res) => {
    const params = req.params.id === undefined ? '' : z.object({ id }).parse(req.params).id
    const requestKey = key
      ? z
          .object({
            'Idempotency-Key': z
              .string()
              .regex(/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i),
          })
          .parse({ 'Idempotency-Key': req.get('Idempotency-Key') })
          ['Idempotency-Key'].toLowerCase()
      : ''
    const read = ['GET', 'HEAD'].includes(req.method)
    empty.parse(read ? (req.body ?? {}) : req.query)
    const value = schema.parse(read ? req.query : req.body === undefined ? {} : req.body)
    res.status(status)
    const data = await action({ ...res.locals, id: params, key: requestKey, res } as Context, value)
    res.json({
      success: true,
      message: res.statusCode === 201 ? 'Created successfully.' : 'Success.',
      data,
      meta: res.locals.meta,
    })
  }
}
