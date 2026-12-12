import { Router } from 'express'
import * as ctrl from '../controllers/categories'
import { auth } from '../middleware/auth'

const router = Router()
router.get('/', auth, ctrl.list)
router.post('/', auth, ctrl.create)
router.patch('/:id', auth, ctrl.update)
router.delete('/:id', auth, ctrl.remove)
export default router
