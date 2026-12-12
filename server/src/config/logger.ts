import pino from 'pino'
export const logger = pino({
  redact: [
    'cookie',
    'authorization',
    'token',
    'password',
    '*.password',
    '*.currentPassword',
    '*.confirmPassword',
    '*.newPassword',
    'req.headers',
  ],
})
