import { useRead } from '../../lib/queryKeys'
import type { Dashboard } from 'shared'
export const useDashboard = () => useRead<Dashboard>('/dashboard')
