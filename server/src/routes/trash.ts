import { Router } from 'express'
import * as ctrl from '../controllers/trash'
import { auth } from '../middleware/auth'

const router = Router()
router.get('/', auth, ctrl.list)
router.delete('/', auth, ctrl.clear)
export default router
