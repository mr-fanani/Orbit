import { Modal } from './Modal'
import type { ComponentProps } from 'react'
export function Sheet(props: ComponentProps<typeof Modal>) {
  return <Modal kind="drawer" {...props} />
}
