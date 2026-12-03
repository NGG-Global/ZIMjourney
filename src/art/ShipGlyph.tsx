/** Small ship line glyph for the current port on the journey route (from the mockup). */
import './art.css'

export function ShipGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg
      className="ship-glyph"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 15h18l-2.5 4.5h-13z" />
      <path d="M6 15v-4h12v4" />
      <path d="M10 11V7h4v4" />
    </svg>
  )
}
