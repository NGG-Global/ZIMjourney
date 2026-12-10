import logoWhite from '../../assets/zim-logo-white.png'
import { ShipScene } from '../art/ShipScene'
import { program } from '../content/program'
import { t } from '../strings.he'
import { NavyHeader } from './NavyHeader'
import './Masthead.css'

/**
 * The program masthead at the top of every screen after Welcome: the ZIM logo and
 * the program name, the ship on the sea, closed by the values strip. App renders it
 * once, outside the per-screen wrapper, so it stays in place (and the ship keeps
 * sailing) while screens change below it.
 */
export function Masthead() {
  return (
    <NavyHeader className="masthead">
      <div className="masthead__brand">
        <img src={logoWhite} alt={t.logoAlt} className="masthead__logo" width={38} height={34} />
        <span className="masthead__rule" aria-hidden="true" />
        <p className="masthead__name" dir="ltr" lang="en">
          {program.program.name}
        </p>
      </div>
      <ShipScene variant="banner" />
    </NavyHeader>
  )
}
