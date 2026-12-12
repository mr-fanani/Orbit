import { Router } from 'express'
import * as ctrl from '../controllers/subtasks'
import { auth } from '../middleware/auth'

const router = Router()
router.get('/tasks/:id/subtasks', auth, ctrl.list)
router.post('/tasks/:id/subtasks', auth, ctrl.create)
router.patch('/subtasks/:id', auth, ctrl.update)
router.delete('/subtasks/:id', auth, ctrl.remove)
export default router
