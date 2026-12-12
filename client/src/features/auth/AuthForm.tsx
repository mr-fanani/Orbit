import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, ArrowRight, Play } from 'lucide-react'
import { login, register } from 'shared'
import { Button } from '../../components/ui/Button'
import { Failure } from '../../components/common/Feedback'
import { HttpError } from '../../services/http'
import { useAuth } from './queries'
export function Demo() {
  const auth = useAuth()
  const run = () => auth.mutate({ kind: 'demo' })
  return (
    <div>
      <Button
        className="demo"
        pending={auth.isPending}
        disabled={auth.error instanceof HttpError && auth.error.status === 429}
        onClick={run}
      >
        <Play /> Try Demo
      </Button>
      <Failure error={auth.error} retry={run} />
    </div>
  )
}
export function AuthForm({ signup = false }: { signup?: boolean }) {
  const auth = useAuth(),
    [visible, toggle] = useState(false)
  const {
    register: bind,
    handleSubmit,
    setError,
    formState: { errors },
    clearErrors,
  } = useForm()
  const submit = handleSubmit((data) => {
    clearErrors()
    const result = (signup ? register : login).safeParse(data)
    if (!result.success) {
      result.error.issues.forEach((i, index) =>
        setError(i.path.join('.'), { message: i.message }, { shouldFocus: !index }),
      )
      return
    }
    auth.mutate({ kind: signup ? 'register' : 'login', body: result.data })
  })
  const locked = auth.isPending || (auth.error instanceof HttpError && auth.error.status === 429)
  return (
    <>
      <div>
        <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
        <p>
          {signup ? 'Start organizing your day with Orbit.' : 'Sign in to your Orbit workspace.'}
        </p>
      </div>
      <form className="stack" noValidate onSubmit={submit}>
        {Object.entries({
          ...(signup ? { name: 'Full Name' } : {}),
          email: 'Email',
          password: 'Password',
          ...(signup ? { confirmPassword: 'Confirm Password' } : {}),
        }).map(([field, label]) => {
          const secret = field.toLowerCase().includes('password')
          return (
            <label key={field}>
              {label}
              <span className="inputWrap">
                <input
                  {...bind(field)}
                  autoComplete={secret ? (signup ? 'new-password' : 'current-password') : field}
                  type={secret && !visible ? 'password' : field === 'email' ? 'email' : 'text'}
                />
                {field === 'password' && (
                  <button
                    type="button"
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    onClick={() => toggle(!visible)}
                  >
                    {visible ? <EyeOff /> : <Eye />}
                  </button>
                )}
              </span>
              <small>{errors[field]?.message?.toString()}</small>
            </label>
          )
        })}
        {!signup && (
          <label className="line">
            <input type="checkbox" {...bind('rememberMe')} />
            Remember me
          </label>
        )}
        <Failure
          error={auth.error}
          retry={() =>
            auth.variables?.kind === 'demo' ? auth.mutate({ kind: 'demo' }) : void submit()
          }
        />
        <Button className="primary" pending={auth.isPending} disabled={locked}>
          {signup ? 'Register' : 'Sign In'}
          <ArrowRight />
        </Button>
        {!signup && (
          <Button type="button" disabled={locked} onClick={() => auth.mutate({ kind: 'demo' })}>
            <Play /> Try Demo
          </Button>
        )}
      </form>
      <p>
        {signup ? 'Already have an account?' : 'New to Orbit?'}{' '}
        <Link to={signup ? '/login' : '/register'}>{signup ? 'Sign In' : 'Register'}</Link>
      </p>
    </>
  )
}
