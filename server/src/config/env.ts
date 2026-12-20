import dotenv from 'dotenv'
import { resolve, basename } from 'node:path'
import { z } from 'shared'
dotenv.config({
  path: resolve(basename(process.cwd()) === 'server' ? '..' : '.', '.env'),
  quiet: true,
})
export const env = z
  .object({
    APP_ORIGIN: z
      .string()
      .transform((value) => value.split(','))
      .pipe(
        z.array(
          z
            .string()
            .trim()
            .url()
            .regex(/^https?:\/\/[^/?#@]+\/?$/i)
            .transform((value) => new URL(value).origin),
        ),
      ),
    JWT_SECRET: z.string().min(32),
    DATABASE_URL: z.string().startsWith('mysql://'),
    PORT: z.coerce.number().default(3000),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    AUTH_LIMIT: z.coerce.number().positive().default(10),
  })
  .parse(process.env)
if (env.NODE_ENV === 'test') {
  const url = process.env.TEST_DATABASE_URL
  if (
    !url ||
    !new URL(url).pathname.endsWith('_test') ||
    new URL(url).pathname === new URL(env.DATABASE_URL).pathname
  )
    throw Error('Separate test DB required')
  env.DATABASE_URL = url
}
