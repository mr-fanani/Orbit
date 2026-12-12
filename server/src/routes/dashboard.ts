import { Router } from 'express'
import * as ctrl from '../controllers/dashboard'
import { auth } from '../middleware/auth'

const router = Router()
router.get('/', auth, ctrl.overview)
export default router
