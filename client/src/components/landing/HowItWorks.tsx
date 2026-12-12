import { useEffect, useRef, useState } from 'react'
import { ListPlus, CalendarRange, CircleCheckBig } from 'lucide-react'
const steps = [
  ['Create your tasks', 'Type a title and press Enter. Add details when you need them.', ListPlus],
  [
    'Organize your day',
    'Set deadlines, choose priorities and pin the work that comes first.',
    CalendarRange,
  ],
  ['Get things done', 'Check off tasks and watch your daily progress grow.', CircleCheckBig],
] as const
export function HowItWorks() {
  const [index, set] = useState(0),
    ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) set(Number((entry.target as HTMLElement).dataset.index))
      },
      { rootMargin: '-35% 0px -35%' },
    )
    for (const el of ref.current!.children) observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const Icon = steps[index][2]
  return (
    <section id="steps" className="section steps">
      <div className="stickyArt">
        <Icon key={index} />
      </div>
      <div ref={ref}>
        {steps.map(([title, text], i) => (
          <div data-index={i} key={title} className={index === i ? 'lit' : ''}>
            <em>0{i + 1}</em>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
