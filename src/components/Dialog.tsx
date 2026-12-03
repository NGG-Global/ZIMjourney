import { useEffect, useRef, type ReactNode } from 'react'
import './Dialog.css'

/**
 * Native <dialog> shown modally: focus is trapped, Escape closes, and the page
 * behind is inert. `variant="sheet"` docks it to the bottom like a phone sheet.
 */
export function Dialog({
  open,
  onClose,
  labelledBy,
  variant = 'center',
  children,
}: {
  open: boolean
  onClose: () => void
  labelledBy: string
  variant?: 'center' | 'sheet'
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={`dialog dialog--${variant}`}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // A tap on the backdrop (the dialog element itself, outside its panel) closes it.
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="dialog__panel">{children}</div>
    </dialog>
  )
}
