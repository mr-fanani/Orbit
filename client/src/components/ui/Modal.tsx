import * as D from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
export function Modal({
  title,
  close,
  children,
  kind = '',
}: {
  title: string
  close: () => void
  children: ReactNode
  kind?: string
}) {
  const [previous] = useState(() => document.activeElement)
  return (
    <D.Root
      open
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <D.Portal>
        <D.Overlay className="veil" />
        <D.Content
          aria-describedby={undefined}
          className={'modal ' + kind}
          onOpenAutoFocus={(e) => {
            const input = (e.target as HTMLElement).querySelector<HTMLElement>('[data-focus]')
            if (input) {
              e.preventDefault()
              input.focus()
            }
          }}
          onCloseAutoFocus={(e) => {
            if (previous instanceof HTMLElement) {
              e.preventDefault()
              previous.focus({ preventScroll: true })
            }
          }}
        >
          <div className="between">
            <D.Title>{title}</D.Title>
            <D.Close aria-label="Close">
              <X />
            </D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  )
}
