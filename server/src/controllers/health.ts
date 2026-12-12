import * as service from '../services/health'
import { endpoint, empty } from '../middleware/validate'

export const health = endpoint(empty, service.health)
