import { Link } from 'react-router-dom'
import logo from '../../assets/orbit.svg'
import type { ReactNode } from 'react'
export function Brand() {
  return (
    <Link to="/" className="brand">
      <img src={logo} alt="" />
      Orbit
    </Link>
  )
}
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth">
      <section className="sky">
        <div className="planet" />
        <h2>
          Organize your tasks.
          <br />
          <em>Find your focus.</em>
        </h2>
      </section>
      <section className="center">
        <div className="authBox stack">
          <Brand />
          {children}
        </div>
      </section>
    </main>
  )
}
