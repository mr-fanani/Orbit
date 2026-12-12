import type { RequestHandler } from 'express'
import { cookie, verify } from '../utils/jwt'
import { db } from '../config/prisma'
import { fail } from '../utils/errors'
export const publicUser = {
  id: true,
  name: true,
  email: true,
  isDemo: true,
  demoExpiresAt: true,
  createdAt: true,
  updatedAt: true,
} as const
export const auth: RequestHandler = async (req, res, next) => {
  const claims = verify(req.cookies[cookie])
  if (!claims?.sub || !claims.exp) return fail(401, 'Sign in required.')
  const record = await db.user.findUnique({
    where: { id: claims.sub },
    select: { ...publicUser, tokenVersion: true },
  })
  if (
    !record ||
    record.tokenVersion !== claims.ver ||
    (record.isDemo && (!record.demoExpiresAt || record.demoExpiresAt <= res.locals.clock.now))
  )
    return fail(401, 'Session expired.')
  const { tokenVersion, ...user } = record
  Object.assign(res.locals, {
    user,
    userId: user.id,
    tokenVersion,
    expiresAt: new Date(claims.exp * 1000),
  })
  next()
}
