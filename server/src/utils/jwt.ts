import jwt from 'jsonwebtoken'
import { env } from '../config/env'
export const cookie = 'orbit_session'
export const options = {
  secure: env.NODE_ENV === 'production',
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
} as const
export function sign(sub: string, ver: number, exp: number) {
  return jwt.sign({ sub, ver, exp }, env.JWT_SECRET, { algorithm: 'HS256' })
}
export function verify(token: string) {
  try {
    return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as jwt.JwtPayload
  } catch {
    return null
  }
}
