import { useEffect, useState } from 'react'
import { refresh, cache } from '../lib/queryClient'
import { zone } from '../services/http'
export function useLocalClock() {
  const [current, set] = useState(zone)
  useEffect(() => {
    let timer: number
    function tick() {
      set(zone())
      void refresh()
      schedule()
    }
    function schedule() {
      clearTimeout(timer)
      const now = new Date()
      let delay = 61000 - (+now % 60000)
      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      delay = Math.min(delay, +midnight - +now + 50)
      function check(data: unknown) {
        if (!data || typeof data !== 'object') return
        if ('dueDate' in data && 'dueTime' in data && data.dueDate && data.dueTime) {
          const next = +new Date(data.dueDate + 'T' + data.dueTime + ':01') - Date.now()
          if (next > 0) delay = Math.min(delay, next + 50)
        } else Object.values(data).forEach(check)
      }
      for (const [, data] of cache.getQueriesData({ queryKey: ['private'] })) check(data)
      timer = window.setTimeout(tick, Math.max(50, delay))
    }
    schedule()
    const unsubscribe = cache.getQueryCache().subscribe((e) => {
      if (e.type === 'updated' && e.action.type === 'success') schedule()
    })
    window.addEventListener('focus', tick)
    return () => {
      clearTimeout(timer)
      unsubscribe()
      window.removeEventListener('focus', tick)
    }
  }, [])
  return current
}
