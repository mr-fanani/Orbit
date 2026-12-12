import * as service from '../services/dashboard'
import { endpoint, empty } from '../middleware/validate'

export const overview = endpoint(empty, service.dashboard)
