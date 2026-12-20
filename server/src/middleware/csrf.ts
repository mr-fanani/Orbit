import type { RequestHandler } from 'express'
import { env } from '../config/env'
import { fail } from '../utils/errors'
export const csrf: RequestHandler = (req, _res, next) => {
  if (
    !['GET', 'HEAD'].includes(req.method) &&
    (!env.APP_ORIGIN.includes(req.get('Origin') ?? '') || req.get('X-Orbit-Request') !== '1')
  )
    fail(403, 'Request origin or header rejected.')
  if (
    (req.get('Transfer-Encoding') || Number(req.get('Content-Length')) > 0) &&
    !req.is('application/json')
  )
    fail(400, 'JSON required.')
  next()
}
