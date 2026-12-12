import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { db } from '../config/prisma'
import { publicUser } from '../middleware/auth'
import type { Context } from '../middleware/validate'
import { sign, cookie, options } from '../utils/jwt'
import { completion } from '../utils/localClock'
import { fail } from '../utils/errors'
import type { Clock } from '../utils/localClock'
import type { User } from '@prisma/client'
const defaults = [
  ['Personal', '#A78BFA', 'User'],
  ['Education', '#60A5FA', 'GraduationCap'],
  ['Work', '#FBBF24', 'Briefcase'],
  ['Development', '#34D399', 'Code'],
  ['Other', '#F87171', 'Tag'],
].map(([name, color, icon]) => ({ name, color, icon }))
const day = 86400000
const hash = (v: string) => bcrypt.hash(v, 12)
export async function register(_c: Context, v: { name: string; email: string; password: string }) {
  return db.user.create({
    data: {
      email: v.email,
      name: v.name,
      passwordHash: await hash(v.password),
      categories: { create: defaults },
    },
    select: publicUser,
  })
}
const credentials = { ...publicUser, tokenVersion: true, passwordHash: true }
function issue(
  c: Context,
  { passwordHash: _secret, tokenVersion, ...user }: User,
  remember = false,
) {
  const exp = Math.floor(
    (user.demoExpiresAt?.getTime() ?? Date.now() + day * (remember ? 30 : 1)) / 1000,
  )
  c.res.cookie(cookie, sign(user.id, tokenVersion, exp), {
    ...options,
    maxAge: exp * 1000 - Date.now(),
  })
  return { user, expiresAt: new Date(exp * 1000) }
}
export async function login(
  c: Context,
  v: { email: string; password: string; rememberMe: boolean },
) {
  const user = await db.user.findUnique({ where: { email: v.email }, select: credentials })
  if (!user || user.isDemo || !(await bcrypt.compare(v.password, user.passwordHash)))
    return fail(401, 'Invalid email or password.')
  return issue(c, user, v.rememberMe)
}
export async function createDemo(clock: Clock, email = randomUUID() + '@demo.invalid') {
  const passwordHash = await hash(randomUUID())
  return db.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        isDemo: true,
        demoExpiresAt: new Date(+clock.now + day),
        name: 'Alex Morgan',
        categories: { create: defaults },
      },
      select: credentials,
    })
    const categories = await tx.category.findMany({
      where: { userId: user.id },
      select: { id: true, name: true },
    })
    const titles = [
      'Review design mockups',
      'Prepare for calculus quiz',
      'Plan team meeting',
      'Read a chapter',
      'Update portfolio',
      'Outline research paper',
      'Book a study room',
      'Organize project files',
      'Write release notes',
      'Submit travel receipts',
      'Practice presentation',
    ]
    for (const [i, title] of titles.entries()) {
      const dueDate = new Date(+new Date(clock.date) + day * (i < 8 ? 0 : i === 9 ? -1 : i - 7))
      await tx.task.create({
        data: {
          userId: user.id,
          title,
          categoryId: categories.find((cat) => cat.name === defaults[i % 5].name)!.id,
          dueDate,
          dueTime: i % 2 ? null : new Date('1970-01-01T' + (10 + i) + ':00:00Z'),
          priority: i % 4 === 0 ? 'HIGH' : i % 2 ? 'MEDIUM' : 'LOW',
          status: i < 3 ? 'COMPLETED' : i === 4 ? 'IN_PROGRESS' : 'TODO',
          completedAt: completion(i < 3 ? 'COMPLETED' : 'TODO', clock.now),
          isPinned: i === 4,
          subtasks:
            i === 4
              ? {
                  create: [
                    { title: 'Choose projects', isCompleted: true, position: 0 },
                    { title: 'Write descriptions', position: 1 },
                  ],
                }
              : undefined,
        },
      })
    }
    return user
  })
}
export const demo = async (c: Context) => issue(c, await createDemo(c.clock))
export const me = async (c: Context) => ({ user: c.user, expiresAt: c.expiresAt })
function editable(c: Context) {
  if (c.user.isDemo) fail(403, 'Demo profiles are read-only.')
}
export async function profile(c: Context, { name }: { name: string }) {
  editable(c)
  return db.user.update({
    where: { id: c.userId, tokenVersion: c.tokenVersion },
    data: { name },
    select: publicUser,
  })
}
async function revoke(c: Context, passwordHash?: string) {
  const result = await db.user.updateMany({
    where: { id: c.userId, tokenVersion: c.tokenVersion },
    data: { tokenVersion: { increment: 1 }, passwordHash },
  })
  if (!result.count) fail(401, 'Session expired.')
  c.res.clearCookie(cookie, options)
  return null
}
export const logout = (c: Context) => revoke(c)
export async function password(c: Context, v: { currentPassword: string; newPassword: string }) {
  editable(c)
  const user = await db.user.findUniqueOrThrow({
    where: { id: c.userId },
    select: { passwordHash: true },
  })
  if (!(await bcrypt.compare(v.currentPassword, user.passwordHash)))
    fail(403, 'Incorrect current password.', 'currentPassword')
  return revoke(c, await hash(v.newPassword))
}
