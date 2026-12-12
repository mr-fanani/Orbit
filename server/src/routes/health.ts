import { Router } from 'express'
import * as ctrl from '../controllers/health'

const router = Router()
router.get('/', ctrl.health)
export default router
