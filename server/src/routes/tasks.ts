import { Router } from 'express'
import * as ctrl from '../controllers/tasks'
import { auth } from '../middleware/auth'

const router = Router()
router.get('/', auth, ctrl.list)
router.post('/', auth, ctrl.create)
router.get('/:id', auth, ctrl.detail)
router.patch('/:id', auth, ctrl.update)
router.patch('/:id/status', auth, ctrl.setStatus)
router.patch('/:id/pin', auth, ctrl.setPin)
router.delete('/:id', auth, ctrl.softDelete)
router.patch('/:id/restore', auth, ctrl.restore)
router.delete('/:id/permanent', auth, ctrl.permanent)
export default router
