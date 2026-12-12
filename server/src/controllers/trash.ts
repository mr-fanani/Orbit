import * as service from '../services/trash'
import { endpoint, empty } from '../middleware/validate'
import * as schemas from 'shared'
export const list = endpoint(schemas.pagination, service.trash)
export const clear = endpoint(empty, service.clear)
