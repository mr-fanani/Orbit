import type { RequestHandler } from 'express'
import { localClock } from '../utils/localClock'
import { fail } from '../utils/errors'
export const timezone: RequestHandler = (req, res, next) => {
  const zone = req.get('X-Timezone')
  if (
    zone === '' ||
    (!zone && /^\/(tasks|trash|dashboard|auth\/demo)(\/|$)/i.test(req.path)) ||
    zone?.match(/^[+-]/)
  )
    fail(422, 'Invalid time zone.', 'X-Timezone')
  try {
    res.locals.clock = localClock(zone ?? 'UTC')
  } catch {
    fail(422, 'Invalid time zone.', 'X-Timezone')
  }
  next()
}
