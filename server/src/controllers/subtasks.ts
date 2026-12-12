import * as service from '../services/subtasks'
import { endpoint, empty } from '../middleware/validate'
import * as schemas from 'shared'
export const list = endpoint(empty, service.list)
export const create = endpoint(schemas.subtask, service.create, 201, true)
export const update = endpoint(schemas.patchSubtask, service.mutate)
export const remove = endpoint(empty, (c) => service.mutate(c))
