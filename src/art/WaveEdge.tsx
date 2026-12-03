/**
 * The wave edge that closes every navy header, filled with the page colour and
 * overlapping the header bottom by 1px. Mockup curve made periodic over 390
 * units and drawn twice so it can drift without a seam.
 */
import './art.css'

const EDGE =
  'M0 12 C 50 2, 100 22, 160 12 S 270 2, 330 12 S 340 22, 390 12 S 490 22, 550 12 S 660 2, 720 12 S 730 22, 780 12 L780 24 L0 24 Z'

export function WaveEdge({ fill = 'var(--sea-mist)' }: { fill?: string }) {
  return (
    <svg className="wave-edge" viewBox="0 0 390 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g className="wave-edge__drift">
        <path d={EDGE} fill={fill} />
      </g>
    </svg>
  )
}
