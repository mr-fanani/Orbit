import { AuthLayout } from '../components/layout/AuthLayout'
import { AuthForm } from '../features/auth/AuthForm'
export default function Register() {
  return (
    <AuthLayout>
      <AuthForm signup />
    </AuthLayout>
  )
}
