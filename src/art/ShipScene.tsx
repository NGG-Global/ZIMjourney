/**
 * Welcome hero illustration: sun, horizon, container ship and three wave layers.
 * Shapes come from reference/prototype.dc.html; colours from the ZIM Design System
 * (ZIM Red and white containers, cyan sea, tints marked for ZIM Blue grounds). The
 * containers are red and white only, like ZIM's own boxes: no blue containers. The
 * hero then closes on the values strip, as on the brand's title slide where a
 * container ship rides the strip. The wave paths are the mockup's curves made
 * periodic over 390 units and drawn twice, so they can drift without a seam.
 *
 * The `banner` variant is the masthead on every screen after Welcome: a shorter
 * crop (the sky above the sun is cut) with the ship centred, and the sea and
 * horizon drawn past both edges so they fill any column width.
 */
import { forwardRef } from 'react'
import './art.css'

const RED = '#93272C' // ZIM Red: the red dry containers
const RED_80 = '#AD5358' // red-80, a tint marked for ZIM Blue grounds
const WINE = '#78273A' // wine berry: ZIM Red's row for ZIM Blue grounds
const WHITE = '#FFFFFF' // ZIMonitor reefers
const GREY = '#E7E7E7' // Grey 20%: reefers in shade
const HULL = '#001A45' // derived: ZIM Blue at 60% lightness, so the hull reads against the sky
const SUN = '#FFC577' // orange-60
const HORIZON = '#335790' // azure
const SEA_BACK = '#0070B4' // lochmara (deep)
const SEA_MID = '#0086C9' // lochmara
const SEA_FRONT = '#009CDE' // ZIM Cyan

const rows: { y: number; x0: number; fills: string[] }[] = [
  { y: 96, x0: 86, fills: [RED, WHITE, WINE, GREY, RED, RED_80, WHITE, WINE] },
  { y: 78, x0: 97, fills: [RED_80, WINE, RED, WHITE, GREY, RED, RED_80] },
  { y: 60, x0: 130, fills: [WHITE, RED, GREY, RED_80] },
]

const WAVE_1 =
  'M0 140 C 40 132, 80 148, 130 140 S 220 132, 270 140 S 350 148, 390 140 S 470 148, 520 140 S 610 132, 660 140 S 740 148, 780 140 L780 190 L0 190 Z'
const WAVE_2 =
  'M0 158 C 50 150, 100 166, 160 158 S 260 150, 310 158 S 340 166, 390 158 S 490 166, 550 158 S 650 150, 700 158 S 730 166, 780 158 L780 190 L0 190 Z'
const WAVE_3 =
  'M0 176 C 60 168, 120 184, 190 176 S 330 184, 390 176 S 510 184, 580 176 S 720 184, 780 176 L780 190 L0 190 Z'

/**
 * One wave layer. In the banner it is repeated every 390 units (one period) from
 * -780 to +780, so the sea reaches both edges while it drifts. The copies overlap
 * by a full period, so no two copies meet edge to edge (that leaves a hairline seam).
 */
const BANNER_OFFSETS = [-780, -390, 0, 390, 780]
function Wave({ d, fill, wide }: { d: string; fill: string; wide: boolean }) {
  if (!wide) return <path d={d} fill={fill} />
  return (
    <>
      {BANNER_OFFSETS.map((x) => (
        <path key={x} d={d} fill={fill} transform={x ? `translate(${x} 0)` : undefined} />
      ))}
    </>
  )
}

type Props = { variant?: 'hero' | 'banner' }

/** The `ref` points at the outer ship group so the Welcome screen can sail it out. */
export const ShipScene = forwardRef<SVGGElement, Props>(function ShipScene({ variant = 'hero' }, shipRef) {
  const banner = variant === 'banner'
  return (
    <svg
      className={`ship-scene${banner ? ' ship-scene--banner' : ''}`}
      viewBox={banner ? '0 30 390 160' : '0 0 390 190'}
      preserveAspectRatio={banner ? 'xMidYMax meet' : undefined}
      aria-hidden="true"
      focusable="false"
    >
      <circle className="ship-scene__sun" cx="318" cy="56" r="22" fill={SUN} />
      <path d={banner ? 'M-800 132 L1200 132' : 'M0 132 L390 132'} stroke={HORIZON} strokeWidth="1" />
      <g ref={shipRef} className="ship-scene__sail">
        <g className="ship-scene__bob">
          {rows.map((row) =>
            row.fills.map((fill, i) => (
              <rect key={`${row.y}-${i}`} x={row.x0 + i * 22} y={row.y} width="21" height="17" fill={fill} />
            )),
          )}
          <rect x="268" y="70" width="30" height="43" fill={WHITE} />
          <rect x="272" y="76" width="22" height="5" fill="#002D72" />
          <rect x="276" y="56" width="13" height="14" fill={HULL} />
          <path d="M60 113 L318 113 L306 140 L84 140 Z" fill={HULL} />
          <path d="M72 128 L312 128 L306 140 L84 140 Z" fill={RED} />
        </g>
      </g>
      <g className="ship-scene__wave ship-scene__wave--1">
        <Wave d={WAVE_1} fill={SEA_BACK} wide={banner} />
      </g>
      <g className="ship-scene__wave ship-scene__wave--2">
        <Wave d={WAVE_2} fill={SEA_MID} wide={banner} />
      </g>
      <g className="ship-scene__wave ship-scene__wave--3">
        <Wave d={WAVE_3} fill={SEA_FRONT} wide={banner} />
      </g>
    </svg>
  )
})
