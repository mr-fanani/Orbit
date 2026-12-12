import { AuthLayout } from '../components/layout/AuthLayout'
import { AuthForm } from '../features/auth/AuthForm'
export default function Login() {
  return (
    <AuthLayout>
      <AuthForm />
    </AuthLayout>
  )
}
