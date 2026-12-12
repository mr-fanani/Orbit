import { useEffect, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { useTaskParams } from '../../hooks/useTaskParams'
import { useSpace } from '../../types/ui'
import { names, priorities } from './queries'
export function TaskFilters({ category }: { category?: string }) {
  const { params, change } = useTaskParams(),
    { categories } = useSpace()
  const search = params.get('search') ?? ''
  const [text, set] = useState(search),
    [expanded, toggle] = useState(false)
  useEffect(() => set(search), [search])
  useEffect(() => {
    if (search === text) return
    const timer = setTimeout(() => change('search', text), 300)
    return () => clearTimeout(timer)
  }, [text, search, change])
  function select(key: string, label: string, options: Record<string, string>) {
    return (
      <select
        aria-label={label}
        value={params.get(key) || ''}
        onChange={(e) => change(key, e.target.value)}
      >
        <option value="">{label}</option>
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    )
  }
  return (
    <div className="stack">
      <div className="line wrap">
        <label className="search">
          <Search />
          <input
            aria-label="Search tasks"
            value={text}
            placeholder="Search tasks…"
            onChange={(e) => set(e.target.value)}
          />
          {text && (
            <button
              onClick={() => {
                set('')
                change('search', '')
              }}
            >
              Clear
            </button>
          )}
        </label>
        <button className="btn" aria-expanded={expanded} onClick={() => toggle(!expanded)}>
          <SlidersHorizontal /> Filters
        </button>
        {select('sortBy', 'Sort by', {
          createdAt: 'Created',
          dueDate: 'Deadline',
          priority: 'Priority',
          title: 'Alphabetical',
          completedAt: 'Completed',
        })}
        {select('order', 'Order', { asc: 'Ascending', desc: 'Descending' })}
      </div>
      {expanded && (
        <div className="line wrap">
          {select('status', 'Status', names)}
          {!category &&
            select('categoryId', 'Category', {
              uncategorized: 'Uncategorized',
              ...Object.fromEntries(categories.map((c) => [c.id, c.name])),
            })}
          {select('priority', 'Priority', priorities)}
          {select('pinned', 'Pin', { true: 'Pinned', false: 'Unpinned' })}
          <input
            type="date"
            aria-label="Due date"
            value={params.get('dueDate') || ''}
            onChange={(e) => change('dueDate', e.target.value)}
          />
        </div>
      )}
    </div>
  )
}
