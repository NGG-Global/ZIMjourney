import { ChevronBack } from '../art/icons'
import { goBack } from '../router'
import './BackButton.css'

/** Back chevron (points right in RTL). Steps back in history, or goes to `fallback`. */
/** Takes its colour from the theme: ZIM Blue on white, white on ZIM Blue. */
export function BackButton({ fallback, label }: { fallback: string; label: string }) {
  return (
    <button type="button" className="back-btn tap" aria-label={label} onClick={() => goBack(fallback)}>
      <ChevronBack size={22} />
    </button>
  )
}
