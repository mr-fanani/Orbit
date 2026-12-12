import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Brand } from '../layout/AuthLayout'
import { Menu, X } from 'lucide-react'
export function Navbar() {
  const [small, set] = useState(false),
    [menu, toggle] = useState(false)
  useEffect(() => {
    const resize = () => set(scrollY > 60)
    resize()
    addEventListener('scroll', resize)
    return () => removeEventListener('scroll', resize)
  }, [])
  return (
    <nav className={'navbar ' + (small ? 'small' : '')}>
      <Brand />
      <div className={'links ' + (menu ? 'shown' : '')} onClick={() => toggle(false)}>
        <a href="#features">Features</a>
        <a href="#steps">How It Works</a>
        <a href="#faq">FAQ</a>
      </div>
      <div className="line">
        <Link to="/login">Sign In</Link>
        <Link className="btn primary" to="/register">
          Get Started
        </Link>
        <button
          className="mobileMenu"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </nav>
  )
}
