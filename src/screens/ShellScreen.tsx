import logoWhite from '../../assets/zim-logo-white.png'
import { program, isSessionOpen } from '../content/program'
import type { Route } from '../router'
import { t } from '../strings.he'
import './ShellScreen.css'

export function ShellScreen({ route }: { route: Route }) {
  return (
    <main className="shell">
      <header className="shell__hero">
        <img src={logoWhite} alt={t.logoAlt} className="shell__logo" />
        <p className="shell__eyebrow" dir="ltr">
          {program.program.name}
        </p>
        <h1 className="shell__title">{program.program.titleHe}</h1>
        <p className="shell__intro">{program.program.introHe}</p>
        <svg className="shell__wave" viewBox="0 0 390 24" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 12 C 50 2, 100 22, 160 12 S 270 2, 330 12 S 380 20, 390 14 L390 24 L0 24 Z" />
        </svg>
      </header>
      <section className="shell__body">
        <p className="shell__note">{t.shellNote}</p>
        <ol className="shell__list">
          {program.sessions.map((s) => (
            <li key={s.n} className="shell__item" data-open={isSessionOpen(s)}>
              <span className="shell__en" dir="ltr">
                Session {s.n} · {s.en}
              </span>
              <span className="shell__he">{s.he}</span>
            </li>
          ))}
        </ol>
        <p className="shell__route" dir="ltr">
          route: {route.name}
        </p>
      </section>
    </main>
  )
}
