import * as service from '../services/tasks'
import { endpoint, empty } from '../middleware/validate'
import * as schemas from 'shared'
export const list = endpoint(schemas.filters, service.list)
export const create = endpoint(schemas.createTask, service.create, 201, true)
export const detail = endpoint(empty, service.get)
export const update = endpoint(schemas.patchTask, service.mutate)
export const setStatus = endpoint(
  schemas.z.object({ status: schemas.status }).strict(),
  service.mutate,
)
export const setPin = endpoint(
  schemas.z.object({ isPinned: schemas.z.boolean() }).strict(),
  service.mutate,
)
export const softDelete = endpoint(empty, (c) => service.mutate(c, {}, 'delete'))
export const restore = endpoint(empty, (c) => service.mutate(c, {}, 'restore'))
export const permanent = endpoint(empty, (c) => service.mutate(c, {}, 'permanent'))
