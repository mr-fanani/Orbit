import { changePassword } from 'shared'
import { leave } from '../../services/http'
import { useSpace } from '../../types/ui'
import { useSettings } from './queries'
import { Button } from '../../components/ui/Button'
import { Failure } from '../../components/common/Feedback'
export function PasswordForm() {
  const { user } = useSpace(),
    m = useSettings(changePassword, 'password', () => leave('/login', true))
  return (
    <form className="card stack" onSubmit={m.submit}>
      <h2>Password</h2>
      {Object.entries({
        currentPassword: 'Current password',
        newPassword: 'New password',
        confirmPassword: 'Confirm password',
      }).map(([key, label]) => (
        <label key={key}>
          {label}
          <input
            type="password"
            autoComplete={key === 'currentPassword' ? 'current-password' : 'new-password'}
            name={key}
            readOnly={user.isDemo}
          />
          <small>{m.field(key)}</small>
        </label>
      ))}
      <Failure error={m.error} retry={m.retry} />
      <Button disabled={user.isDemo} pending={m.isPending}>
        Change Password
      </Button>
    </form>
  )
}
