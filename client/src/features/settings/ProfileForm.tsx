import { profile } from 'shared'
import { toast } from 'sonner'
import { useSpace } from '../../types/ui'
import { cache } from '../../lib/queryClient'
import { useSettings } from './queries'
import { Button } from '../../components/ui/Button'
import { Failure } from '../../components/common/Feedback'
export function ProfileForm() {
  const { user } = useSpace(),
    m = useSettings(profile, 'profile', () => {
      void cache.invalidateQueries({ queryKey: ['session'] })
      toast.success('Profile updated')
    })
  return (
    <form className="card stack" onSubmit={m.submit}>
      <h2>Profile</h2>
      <label>
        Full Name
        <input name="name" readOnly={user.isDemo} defaultValue={user.name} />
        <small>{m.field('name')}</small>
      </label>
      <label>
        Email
        <input readOnly value={user.email} />
      </label>
      <Failure error={m.error} retry={m.retry} />
      <Button disabled={user.isDemo} pending={m.isPending}>
        Save Profile
      </Button>
    </form>
  )
}
