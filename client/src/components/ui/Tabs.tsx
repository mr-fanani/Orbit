import * as T from '@radix-ui/react-tabs'
import { List, Columns3 } from 'lucide-react'
export function Tabs({ value, change }: { value: string; change: (v: string) => void }) {
  return (
    <T.Root value={value} onValueChange={change}>
      <T.List className="tabs">
        <T.Trigger value="list">
          <List />
          List
        </T.Trigger>
        <T.Trigger value="kanban">
          <Columns3 />
          Kanban
        </T.Trigger>
      </T.List>
    </T.Root>
  )
}
