import type { Task } from 'shared'
import { useRead } from '../../lib/queryKeys'
export const useTrash = (page: string) => useRead<Task[]>('/trash?page=' + page)
