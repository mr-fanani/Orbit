import { CTA } from './Hero'
import { Brand } from '../layout/AuthLayout'
export function Footer() {
  return (
    <>
      <section className="section">
        <h2>Ready to get organized?</h2>
        <CTA />
      </section>
      <footer className="between">
        <Brand />
        <p>Organize your tasks. Find your focus.</p>
        <p>Built by Moh. Ridwan Fanani</p>
      </footer>
    </>
  )
}
