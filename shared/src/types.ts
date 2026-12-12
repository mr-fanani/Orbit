export type Id = string
export type Instant = string // ISO 8601 UTC dengan sufiks Z
export type Status = 'TODO' | 'IN_PROGRESS' | 'COMPLETED'
export type Priority = 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE'
export type Audit = { id: Id; createdAt: Instant; updatedAt: Instant }
export type User = Audit & {
  name: string
  email: string
  isDemo: boolean
  demoExpiresAt: Instant | null
}
export type CategoryInput = { name: string; color: string; icon: string }
export type Category = Audit & CategoryInput
export type SubtaskInput = { title: string; isCompleted?: boolean }
export type Subtask = Audit & Required<SubtaskInput> & { taskId: Id; position: number }
export type TaskFields = {
  title: string
  description: string | null
  dueDate: string | null // YYYY-MM-DD
  dueTime: string | null // HH:mm
  categoryId: Id | null
  status: Status
  priority: Priority
  isPinned: boolean
}
export type CreateTask = Pick<TaskFields, 'title'> &
  Partial<Omit<TaskFields, 'title'>> & { subtasks?: SubtaskInput[] }
export type UpdateTask = Partial<TaskFields>
export type Task = Audit &
  TaskFields & {
    completedAt: Instant | null
    deletedAt: Instant | null
    subtasks: Subtask[]
    isOverdue: boolean
  }
export type Session = { user: User; expiresAt: Instant }
export type Dashboard = {
  todayTotal: number
  todayCompleted: number
  overdueTotal: number
  dailyProgress: number | null
  today: Task[]
  highPriority: Task[]
  upcoming: Task[]
}
export type Meta = { page: number; limit: number; total: number; totalPages: number }
export type Ok<T> = { success: true; message: string; data: T }
export type Page<T> = Ok<T[]> & { meta: Meta }
export type Failure = {
  success: false
  message: string
  errors: { field: string; message: string }[]
}
