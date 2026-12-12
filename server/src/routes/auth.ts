import { Router } from 'express'
import * as ctrl from '../controllers/auth'
import { auth } from '../middleware/auth'
import { limiter } from '../middleware/rateLimit'
const router = Router()
router.post('/register', limiter, ctrl.register)
router.post('/login', limiter, ctrl.login)
router.post('/demo', limiter, ctrl.demo)
router.get('/me', auth, ctrl.me)
router.post('/logout', auth, ctrl.logout)
router.patch('/profile', auth, ctrl.profile)
router.patch('/password', auth, ctrl.password)
export default router
