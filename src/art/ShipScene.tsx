/**
 * Welcome hero illustration: sun, horizon, container ship and three wave layers.
 * Shapes and colours come from reference/prototype.dc.html. The wave paths are
 * the mockup's curves made periodic over 390 units (end point and tangent match
 * the start) and drawn twice, so they can drift sideways without a seam.
 */
import { forwardRef } from 'react'
import './art.css'

const ORANGE = '#E8632A'
const MIST = '#F4F7FC'
const TEAL = '#2E8A8A'
const STEEL = '#8C9BBF'
const SAND = '#E9B949'

const rows: { y: number; x0: number; fills: string[] }[] = [
  { y: 96, x0: 86, fills: [ORANGE, MIST, TEAL, STEEL, ORANGE, SAND, MIST, TEAL] },
  { y: 78, x0: 97, fills: [TEAL, SAND, ORANGE, MIST, STEEL, ORANGE, TEAL] },
  { y: 60, x0: 130, fills: [STEEL, ORANGE, TEAL, MIST] },
]

const WAVE_1 =
  'M0 140 C 40 132, 80 148, 130 140 S 220 132, 270 140 S 350 148, 390 140 S 470 148, 520 140 S 610 132, 660 140 S 740 148, 780 140 L780 190 L0 190 Z'
const WAVE_2 =
  'M0 158 C 50 150, 100 166, 160 158 S 260 150, 310 158 S 340 166, 390 158 S 490 166, 550 158 S 650 150, 700 158 S 730 166, 780 158 L780 190 L0 190 Z'
const WAVE_3 =
  'M0 176 C 60 168, 120 184, 190 176 S 330 184, 390 176 S 510 184, 580 176 S 720 184, 780 176 L780 190 L0 190 Z'

/** The `ref` points at the outer ship group so the Welcome screen can sail it out. */
export const ShipScene = forwardRef<SVGGElement>(function ShipScene(_props, shipRef) {
  return (
    <svg className="ship-scene" viewBox="0 0 390 190" aria-hidden="true" focusable="false">
      <circle className="ship-scene__sun" cx="318" cy="56" r="22" fill="#F2A27A" />
      <path d="M0 132 L390 132" stroke="#3B5199" strokeWidth="1" />
      <g ref={shipRef} className="ship-scene__sail">
        <g className="ship-scene__bob">
          {rows.map((row) =>
            row.fills.map((fill, i) => (
              <rect key={`${row.y}-${i}`} x={row.x0 + i * 22} y={row.y} width="21" height="17" fill={fill} />
            )),
          )}
          <rect x="268" y="70" width="30" height="43" fill={MIST} />
          <rect x="272" y="76" width="22" height="5" fill="#1D2B62" />
          <rect x="276" y="56" width="13" height="14" fill="#121B42" />
          <path d="M60 113 L318 113 L306 140 L84 140 Z" fill="#0E1638" />
          <path d="M72 128 L312 128 L306 140 L84 140 Z" fill="#B8460F" />
        </g>
      </g>
      <g className="ship-scene__wave ship-scene__wave--1">
        <path d={WAVE_1} fill="#2A3D84" />
      </g>
      <g className="ship-scene__wave ship-scene__wave--2">
        <path d={WAVE_2} fill="#22336F" />
      </g>
      <g className="ship-scene__wave ship-scene__wave--3">
        <path d={WAVE_3} fill={MIST} />
      </g>
    </svg>
  )
})
