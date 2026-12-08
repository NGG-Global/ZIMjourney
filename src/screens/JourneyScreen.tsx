import { useState, type CSSProperties } from 'react'
import logoWhite from '../../assets/zim-logo-white.png'
import { ChevronForward, GearIcon, TicketIcon } from '../art/icons'
import { ShipGlyph } from '../art/ShipGlyph'
import { NavyHeader } from '../components/NavyHeader'
import { ProgressBar } from '../components/ProgressBar'
import { currentSession, isSessionOpen, program } from '../content/program'
import { useFirstTime } from '../motion/motion'
import { navigate, paths } from '../router'
import { sessionProgress } from '../storage/completion'
import { useJournal } from '../storage/JournalProvider'
import { t } from '../strings.he'
import { InstallTip } from './InstallTip'
import { SettingsSheet } from './SettingsSheet'
import './JourneyScreen.css'

export function JourneyScreen() {
  const { journal } = useJournal()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const intro = useFirstTime('journey-route')
  const mode = program.program.focusMode
  const current = currentSession()
  const name = journal?.name.trim() || t.displayNameFallback
  const progress = current ? sessionProgress(current, journal?.sessions[current.n], mode) : null
  const sessions = program.sessions

  return (
    <main className="screen journey">
      <NavyHeader className="journey__header">
        <button type="button" className="journey__gear tap" aria-label={t.settingsOpen} onClick={() => setSettingsOpen(true)}>
          <GearIcon size={22} />
        </button>
        <div className="journey__top">
          <div>
            <p className="journey__greeting" dir="auto">
              {t.greeting(name)}
            </p>
            <h1 className="journey__title">{t.journeyTitle}</h1>
          </div>
          <img src={logoWhite} alt={t.logoAlt} className="journey__logo" width={38} height={34} />
        </div>
        {current && progress && (
          <>
            <div className="journey__progress-row">
              <span>
                {t.sessionLabelHe(current.n)} · <span dir="ltr">{current.en}</span>
              </span>
              <span dir="ltr">
                {progress.done}/{progress.total}
              </span>
            </div>
            <ProgressBar done={progress.done} total={progress.total} label={t.progressLabel(current.n)} />
          </>
        )}
      </NavyHeader>

      <div className="journey__body">
        <InstallTip />
        <p className="section-label journey__route-label">{t.routeLabel(sessions.length)}</p>
        <ol className="route" data-intro={intro || undefined}>
          {sessions.map((s, i) => {
            const open = isSessionOpen(s)
            const isCurrent = current?.n === s.n
            const prog = sessionProgress(s, journal?.sessions[s.n], mode)
            const cta = prog.done === 0 ? t.ctaStart : prog.complete ? t.ctaDone : t.ctaContinue
            const last = i === sessions.length - 1
            const style = { '--i': i } as CSSProperties
            return (
              <li key={s.n} className="route__stop" style={style}>
                <div className="route__rail" aria-hidden="true">
                  <span className={`route__port ${isCurrent ? 'route__port--current' : open ? 'route__port--open' : ''}`}>
                    {isCurrent ? <ShipGlyph /> : <span className="route__port-n">{s.n}</span>}
                  </span>
                  {!last && (
                    <span className="route__line">
                      <span className="route__line-ink" />
                    </span>
                  )}
                </div>
                <div className="route__content">
                  {open ? (
                    <button type="button" className="route__card tap" onClick={() => navigate(paths.session(s.n))}>
                      <span className="rule" aria-hidden="true" />
                      <span className="route__card-en eyebrow--en" dir="ltr">
                        {t.sessionLabelEn(s.n, s.en)}
                      </span>
                      <span className="route__card-he">{s.he}</span>
                      <span className="route__card-sub" dir="auto">
                        {s.subtitleHe}
                      </span>
                      <span className="route__card-cta">
                        {cta}
                        <ChevronForward size={16} strokeWidth={2} />
                      </span>
                    </button>
                  ) : (
                    <div className="route__locked">
                      <p className="route__locked-en eyebrow--en" dir="ltr">
                        {t.sessionLabelEn(s.n, s.en)}
                      </p>
                      <p className="route__locked-he">
                        {s.he}
                        <span className="visually-hidden"> ({t.lockedLabel})</span>
                      </p>
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="journey__pass">
        <button type="button" className="journey__pass-btn tap" data-theme="negative" onClick={() => navigate(paths.pass())}>
          <TicketIcon size={26} className="journey__pass-icon" />
          <span className="journey__pass-text">
            <span className="journey__pass-title">{t.passCardTitle}</span>
            <span className="journey__pass-sub">{t.passCardSub}</span>
          </span>
          <ChevronForward size={18} />
        </button>
      </div>

      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </main>
  )
}
