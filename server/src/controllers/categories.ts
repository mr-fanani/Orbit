import * as service from '../services/categories'
import { endpoint, empty } from '../middleware/validate'
import * as schemas from 'shared'
export const list = endpoint(empty, service.list)
export const create = endpoint(schemas.category, service.create, 201, true)
export const update = endpoint(schemas.patchCategory, service.edit)
export const remove = endpoint(empty, service.remove)
