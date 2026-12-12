import type { ErrorRequestHandler } from 'express'
import { ZodError } from 'shared'
import { ApiError } from '../utils/errors'
import { logger } from '../config/logger'
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let code = 500,
    message = 'Internal server error.',
    errors: { field: string; message: string }[] = []
  if (err instanceof ZodError) {
    code = 422
    message = 'Validation failed.'
    errors = err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
  } else if (err instanceof ApiError) {
    code = err.code
    message = err.message
    if (err.field) errors.push({ field: err.field, message })
  } else if (err.code === 'P2002') {
    code = 409
    message = 'Email or category name already in use.'
  } else if (err.code === 'P2025') {
    code = 404
    message = 'Resource not found.'
  } else if (err.status === 413) {
    code = 413
    message = 'Request too large.'
  } else if (err.status === 400 || err instanceof URIError) {
    code = 400
    message = 'Malformed request.'
  } else logger.error({ requestId: res.locals.requestId, code: err.code }, message)
  res.status(code).json({ success: false, message, errors })
}
