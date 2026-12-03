/** 3×3 grid of orange tints that marks a group activity (heat map) row. */
import './art.css'

const cells = ['--heat-1', '--heat-4', '--heat-2', '--heat-4', '--heat-5', '--heat-3', '--heat-2', '--heat-3', '--heat-1']

export function HeatGlyph() {
  return (
    <span className="heat-glyph" aria-hidden="true">
      {cells.map((c, i) => (
        <span key={i} style={{ background: `var(${c})` }} />
      ))}
    </span>
  )
}
