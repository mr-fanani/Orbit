import { Router } from 'express'
import auth from './auth'
import tasks from './tasks'
import subtasks from './subtasks'
import trash from './trash'
import dashboard from './dashboard'
import health from './health'
import categories from './categories'
export const api = Router()
api.use('/auth', auth)
api.use('/tasks', tasks)
api.use('/', subtasks)
api.use('/trash', trash)
api.use('/dashboard', dashboard)
api.use('/health', health)
api.use('/categories', categories)
