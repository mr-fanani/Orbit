import * as service from '../services/auth'
import { endpoint, empty } from '../middleware/validate'
import * as schemas from 'shared'
export const register = endpoint(schemas.register, service.register, 201)
export const login = endpoint(schemas.login, service.login)
export const demo = endpoint(empty, service.demo, 201)
export const me = endpoint(empty, service.me)
export const logout = endpoint(empty, service.logout)
export const profile = endpoint(schemas.profile, service.profile)
export const password = endpoint(schemas.changePassword, service.password)
