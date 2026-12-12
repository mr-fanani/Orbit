import { createContext, useContext } from 'react'
import type { Category, User } from 'shared'
export type Workspace = {
  user: User
  categories: Category[]
  zone: string
  open: (id: string) => void
  add: () => void
}
export const Space = createContext<Workspace | null>(null)
export function useSpace() {
  return useContext(Space)!
}
