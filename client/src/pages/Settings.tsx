import { ProfileForm } from '../features/settings/ProfileForm'
import { PasswordForm } from '../features/settings/PasswordForm'
import { CategoryManager } from '../features/categories/CategoryManager'
import { http, leave, HttpError } from '../services/http'
import { reset } from '../lib/queryClient'
import { createRoot } from 'react-dom/client'
import { Failure, Loading } from '../components/common/Feedback'
function logout() {
  const overlay = document.createElement('div')
  overlay.className = 'lockout center'
  document.body.append(overlay)
  document.getElementById('root')!.inert = true
  const root = createRoot(overlay)
  async function run() {
    root.render(<Loading />)
    try {
      await http('/auth/logout', 'POST')
      leave('/', true)
    } catch (e) {
      if (e instanceof HttpError && e.status === 401) {
        leave('/', true)
        return
      }
      root.render(<Failure error={e as Error} retry={run} />)
    }
  }
  reset()
  void run()
}
export default function Settings() {
  return (
    <div className="stack">
      <header className="between">
        <h1>Settings</h1>
        <button className="btn" onClick={logout}>
          Logout
        </button>
      </header>
      <div className="settings">
        <div className="stack">
          <ProfileForm />
          <PasswordForm />
        </div>
        <CategoryManager />
      </div>
    </div>
  )
}
