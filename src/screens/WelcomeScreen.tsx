import { useRef, useState, type FormEvent } from 'react'
import logoWhite from '../../assets/zim-logo-white.png'
import { AlertIcon, ChevronForward } from '../art/icons'
import { ShipScene } from '../art/ShipScene'
import privacyIcon from '../art/zim/expertise-120x120.svg'
import { ValuesStrip } from '../components/ValuesStrip'
import { program } from '../content/program'
import { animate, prefersReducedMotion } from '../motion/motion'
import { navigate, paths } from '../router'
import { useJournal } from '../storage/JournalProvider'
import { t } from '../strings.he'
import './WelcomeScreen.css'
import { fieldDir } from '../components/fieldDir'

const SAIL_MS = 600
/** The screen transition starts while the ship is still leaving. */
const NAVIGATE_AT_MS = 420

export function WelcomeScreen() {
  const { journal, storageLost, start } = useJournal()
  const p = program.program
  const [name, setName] = useState(journal?.name ?? '')
  const [error, setError] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const shipRef = useRef<SVGGElement>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (leaving) return
    const trimmed = name.trim()
    if (!trimmed) {
      setError(true)
      inputRef.current?.focus()
      return
    }
    setLeaving(true)
    inputRef.current?.blur()
    animate(shipRef.current, [{ transform: 'translateX(0)' }, { transform: 'translateX(-460px)' }], {
      duration: SAIL_MS,
      easing: 'ease-in',
      fill: 'forwards',
    })
    const wait = prefersReducedMotion() ? 0 : NAVIGATE_AT_MS
    await Promise.all([start(trimmed), new Promise((r) => window.setTimeout(r, wait))])
    navigate(paths.journey(), { replace: true, dir: 'forward' })
  }

  return (
    <main className="screen welcome">
      <header className="welcome__hero" data-theme="negative">
        <img src={logoWhite} alt={t.logoAlt} className="welcome__logo" width={51} height={46} />
        <p className="welcome__eyebrow eyebrow--en" dir="ltr">
          {p.name}
        </p>
        <h1 className="welcome__title">{p.titleHe}</h1>
        <p className="welcome__intro">{p.introHe}</p>
        <ShipScene ref={shipRef} />
        <ValuesStrip className="welcome__strip values-strip--intro" />
      </header>

      <form className="welcome__body" onSubmit={onSubmit} noValidate>
        {storageLost && (
          <div className="welcome__notice" role="note">
            <AlertIcon size={24} className="welcome__notice-icon" />
            <div>
              <p className="welcome__notice-title">{t.storageLostTitle}</p>
              <p className="welcome__notice-body">{t.storageLostBody}</p>
            </div>
          </div>
        )}

        <div className="welcome__privacy">
          <img src={privacyIcon} alt="" className="welcome__privacy-icon" width={56} height={56} />
          <div>
            <p className="welcome__privacy-title">{p.privacyTitleHe}</p>
            <p className="welcome__privacy-body">{p.privacyBodyHe}</p>
          </div>
        </div>

        <label className="label welcome__label">
          {p.nameLabelHe}
          <input
            ref={inputRef}
            className="fld welcome__input"
            type="text"
            dir={fieldDir(name)}
            name="given-name"
            autoComplete="given-name"
            enterKeyHint="go"
            maxLength={40}
            placeholder={p.namePlaceholderHe}
            value={name}
            aria-invalid={error || undefined}
            aria-describedby={error ? 'name-error' : undefined}
            onChange={(e) => {
              setName(e.target.value)
              if (error && e.target.value.trim()) setError(false)
            }}
          />
        </label>
        {error && (
          <p id="name-error" className="welcome__error">
            <AlertIcon size={18} />
            {t.nameRequired}
          </p>
        )}

        <button type="submit" className="btn btn--primary welcome__cta" aria-busy={leaving || undefined}>
          {p.startCtaHe}
          <ChevronForward size={18} strokeWidth={2} />
        </button>
        <p className="welcome__footnote">{p.languageNoteHe}</p>
      </form>
    </main>
  )
}
