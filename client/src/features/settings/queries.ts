import { useState } from 'react'
import { type z } from 'shared'
import { useWrite } from '../../lib/queryKeys'
import { HttpError } from '../../services/http'
import type { FormEvent } from 'react'
export function useSettings(schema: z.ZodType, path: string, after: () => void) {
  const m = useWrite(),
    [errors, set] = useState<Record<string, string>>({})
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const result = schema.safeParse(Object.fromEntries(new FormData(form)))
    if (!result.success) {
      set(Object.fromEntries(result.error.issues.map((i) => [i.path[0], i.message])))
      ;(form.elements.namedItem(String(result.error.issues[0].path[0])) as HTMLElement)?.focus()
      return
    }
    set({})
    m.send({ path: '/auth/' + path, body: result.data, after })
  }
  return {
    ...m,
    submit,
    field: (name: string) =>
      errors[name] ||
      (m.error instanceof HttpError && m.error.fields.find((f) => f.field === name)?.message),
  }
}
