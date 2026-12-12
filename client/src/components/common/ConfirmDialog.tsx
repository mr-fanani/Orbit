import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
export function ConfirmDialog({
  title,
  close,
  confirm,
  pending,
}: {
  title: string
  close: () => void
  confirm: () => void
  pending?: boolean
}) {
  return (
    <Modal title={title} close={close}>
      <div className="end">
        <Button data-focus onClick={close}>
          Cancel
        </Button>
        <Button className="danger" pending={pending} onClick={confirm}>
          Confirm
        </Button>
      </div>
    </Modal>
  )
}
