import { useParams } from 'react-router-dom'
import { useSpace } from '../types/ui'
import { TaskList } from '../features/tasks/TaskList'
import NotFound from './NotFound'
export default function Category() {
  const { id } = useParams(),
    c = useSpace().categories.find((i) => i.id === id)
  return c ? <TaskList title={c.name} category={id} /> : <NotFound />
}
