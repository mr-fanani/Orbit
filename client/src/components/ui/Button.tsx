import type { ButtonHTMLAttributes } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../lib/cn'
export function Button({
  pending,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { pending?: boolean }) {
  return (
    <button {...props} className={cn('btn', className)} disabled={pending || props.disabled}>
      {pending && <LoaderCircle className="animate-spin" />}
      {children}
    </button>
  )
}
