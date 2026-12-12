import { useState } from 'react'
import { icons, category, type Category } from 'shared'
import { Pencil, Trash2 } from 'lucide-react'
import { useSpace } from '../../types/ui'
import { iconMap } from '../../components/layout/Sidebar'
import { Failure } from '../../components/common/Feedback'
import { Button } from '../../components/ui/Button'
import { useCategories } from './queries'
export function CategoryManager() {
  const { categories } = useSpace(),
    m = useCategories()
  const [edit, set] = useState<Category>(),
    [error, report] = useState('')
  return (
    <section className="card stack">
      <h2>Categories</h2>
      {categories.map((c) => {
        const Icon = iconMap[c.icon as keyof typeof iconMap]
        return (
          <div className="line" key={c.id}>
            <Icon color={c.color} />
            <span className="grow">{c.name}</span>
            <button aria-label={'Edit ' + c.name} onClick={() => set(c)}>
              <Pencil />
            </button>
            <button
              disabled={m.isPending}
              aria-label={'Delete ' + c.name}
              onClick={() => {
                if (edit?.id === c.id) set(undefined)
                m.remove(c.id)
              }}
            >
              <Trash2 />
            </button>
          </div>
        )
      })}
      <form
        key={edit?.id ?? 'new'}
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          const form = e.currentTarget,
            r = category.safeParse(Object.fromEntries(new FormData(form)))
          if (!r.success) {
            report(r.error.issues[0].message)
            return
          }
          report('')
          m.send({
            path: '/categories' + (edit ? '/' + edit.id : ''),
            method: edit ? 'PATCH' : 'POST',
            body: r.data,
            after: () => {
              set(undefined)
              form.reset()
            },
          })
        }}
      >
        <label>
          Category name
          <input name="name" defaultValue={edit?.name} />
          <small>{error}</small>
        </label>
        <div className="pair">
          <label>
            Icon
            <select name="icon" defaultValue={edit?.icon ?? 'Tag'}>
              {icons.map((i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
          </label>
          <label>
            Color
            <input name="color" type="color" defaultValue={edit?.color ?? '#a78bfa'} />
          </label>
        </div>
        <Failure error={m.error} retry={m.retry} />
        <div className="end">
          {edit && (
            <Button type="button" onClick={() => set(undefined)}>
              Cancel
            </Button>
          )}
          <Button pending={m.isPending}>{edit ? 'Save Category' : 'Add Category'}</Button>
        </div>
      </form>
    </section>
  )
}
