import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Demo } from '../../features/auth/AuthForm'
import { lazy, Suspense } from 'react'
const Preview = lazy(() => import('./Preview'))
export function CTA() {
  return (
    <div className="cta">
      <Link className="btn primary" to="/register">
        Get Started Free <ArrowRight />
      </Link>
      <Demo />
    </div>
  )
}
export function Hero() {
  return (
    <section className="hero sky">
      <div aria-hidden className="stars">
        {Array.from({ length: 110 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 71.61) % 100) + '%',
              top: ((i * i * 7.13) % 94) + '%',
              animationDelay: -(i % 9) + 's',
            }}
          />
        ))}
      </div>
      <div aria-hidden className="horizon" />
      <div className="heroText">
        <h1>
          Organize your tasks.
          <br /> <em>Find your focus.</em>
        </h1>
        <p>
          Plan your day, track deadlines, and see your progress.{' '}
          <br />
          One calm space for everything on your list.
        </p>
        <CTA />
      </div>
      <Suspense fallback={<div className="preview" />}>
        <Preview />
      </Suspense>
    </section>
  )
}
