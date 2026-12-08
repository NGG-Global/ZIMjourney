import './ValuesStrip.css'

/**
 * The ZIM values strip: five unequal colour segments (purple, orange, red,
 * green, cyan, start to end) along the bottom edge of a block. Square ends,
 * full bleed, 8px on screen. Decorative; the official artwork's value words
 * are print-only.
 */
export function ValuesStrip({ className = '' }: { className?: string }) {
  return (
    <div className={`values-strip ${className}`} aria-hidden="true">
      <span className="values-strip__v1" />
      <span className="values-strip__v2" />
      <span className="values-strip__v3" />
      <span className="values-strip__v4" />
      <span className="values-strip__v5" />
    </div>
  )
}
