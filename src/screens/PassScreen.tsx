import { useRef, useState } from 'react'
import logoWhite from '../../assets/zim-logo-white.png'
import { DownloadIcon } from '../art/icons'
import { BackButton } from '../components/BackButton'
import { ValuesStrip } from '../components/ValuesStrip'
import { useToast } from '../components/Toast'
import { currentSession, findTask, getSession, program } from '../content/program'
import { deliverPng, renderNodeToPng, type SaveOutcome } from '../export/saveImage'
import { paths } from '../router'
import { profileNames, teamInsight, writtenActions } from '../storage/team'
import { usePhotoUrl, useJournal } from '../storage/JournalProvider'
import { t } from '../strings.he'
import './PassScreen.css'

/** ZIM Blue: the export's background, matching the frame. */
const ZIM_BLUE = '#002D72'

/** "Journey pass": the session's outputs styled as a boarding pass (SPEC §2.8). */
export function PassScreen({ n }: { n?: number }) {
  const { journal, getTask } = useJournal()
  const toast = useToast()
  const session = n !== undefined ? getSession(n) : currentSession()
  const frameRef = useRef<HTMLDivElement>(null)
  const pending = useRef<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  // Off on every visit: names next to labels such as "שחוק/ה" should not reach the gallery by accident.
  const [showProfiles, setShowProfiles] = useState(false)

  const photoTask = session && findTask(session, 'photo')
  const valuesTask = session && findTask(session, 'values')
  const focusTask = session && findTask(session, 'focus')
  const teamTask = session && findTask(session, 'team')
  const textTasks = session ? session.tasks.filter((x) => x.type === 'text') : []

  const photo = photoTask ? getTask(session.n, photoTask.id, 'photo') : undefined
  const photoUrl = usePhotoUrl(photo?.photoKey)
  if (!session) return null

  const mode = program.program.focusMode
  const reason = photo?.caption.trim() ?? ''
  const values = valuesTask ? (getTask(session.n, valuesTask.id, 'values')?.values ?? []).map((v) => v.trim()).filter(Boolean) : []
  const focusItems = focusTask ? Array.from({ length: focusTask.count }, (_, i) => getTask(session.n, focusTask.id, 'focus')?.items[i]) : []
  const members = teamTask ? (getTask(session.n, teamTask.id, 'team')?.members ?? []) : []
  const firsts = members.filter((m) => m.first)
  const insight = teamTask ? teamInsight(teamTask, members) : ''
  const name = journal?.name.trim() || t.displayNameFallback
  const filename = t.passFileName(session.n)

  function report(outcome: SaveOutcome) {
    if (outcome === 'shared') toast.show(t.passShared)
    else if (outcome === 'downloaded') toast.show(t.passDownloaded)
  }

  async function onSave() {
    if (busy || !frameRef.current) return
    // A PNG prepared earlier is waiting for a fresh tap (the share sheet needs one).
    if (pending.current) {
      const blob = pending.current
      pending.current = null
      try {
        report(await deliverPng(blob, filename, t.passShareTitle))
      } catch {
        toast.show(t.passSaveError)
      }
      return
    }
    setBusy(true)
    try {
      const blob = await renderNodeToPng(frameRef.current, ZIM_BLUE)
      try {
        report(await deliverPng(blob, filename, t.passShareTitle))
      } catch (err) {
        if ((err as DOMException)?.name === 'NotAllowedError') {
          // Rendering took long enough that the tap no longer counts; keep the PNG for the next tap.
          pending.current = blob
          toast.show(t.passShareAgain)
        } else {
          throw err
        }
      }
    } catch {
      toast.show(t.passSaveError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="screen pass-screen" data-theme="negative">
      <div className="pass-screen__head">
        <BackButton fallback={paths.journey()} label={t.backToJourney} />
        <h1 className="pass-screen__title">{t.passCardTitle}</h1>
      </div>

      <div ref={frameRef} className="pass-frame">
        <article className="pass" aria-label={t.passCardTitle} data-theme="positive">
          <header className="pass__top">
            <div>
              <p className="pass__eyebrow eyebrow--en" dir="ltr">
                {t.passEyebrow(program.program.name)}
              </p>
              <p className="pass__name" dir="auto">
                {name}
              </p>
            </div>
            <img src={logoWhite} alt={t.logoAlt} className="pass__logo" width={38} height={34} />
          </header>

          <dl className="pass__fields">
            <div>
              <dt>{t.passPort}</dt>
              <dd>{t.passPortValue(session.n, session.he)}</dd>
            </div>
            <div>
              <dt>{t.passDestination}</dt>
              <dd>{program.program.passDestinationHe}</dd>
            </div>
          </dl>

          {photoUrl && <img className="pass__photo" src={photoUrl} alt={photoTask?.titleHe ?? ''} />}

          <div className="pass__section pass__section--upper">
            {reason && (
              <p className="pass__reason" dir="auto">
                {reason}
              </p>
            )}
            {valuesTask && (
              <div>
                <p className="pass__label">{valuesTask.titleHe}</p>
                <div className="tags">
                  {values.length > 0 ? (
                    values.map((v, i) => (
                      <span key={i} className="tag pass__tag" dir="auto">
                        {v}
                      </span>
                    ))
                  ) : (
                    <span className="pass__empty">{t.passValuesNone}</span>
                  )}
                </div>
              </div>
            )}
            {teamTask && insight && (
              <div>
                <p className="pass__label">{teamTask.copy.insightLabelHe}</p>
                <p className="pass__insight">{insight}</p>
              </div>
            )}
          </div>

          <div className="pass__tear" aria-hidden="true">
            <span className="pass__tear-half pass__tear-half--start" />
            <span className="pass__tear-half pass__tear-half--end" />
            <span className="pass__notch pass__notch--start" />
            <span className="pass__notch pass__notch--end" />
          </div>

          <div className="pass__section pass__section--lower">
            {textTasks.map((task) => {
              const text = getTask(session.n, task.id, 'text')?.text.trim()
              if (!text || task.type !== 'text') return null
              return (
                <div key={task.id}>
                  <p className="pass__label">{task.promptHe}</p>
                  <p className="pass__insight" dir="auto">
                    {text}
                  </p>
                </div>
              )
            })}
            {focusTask && (
              <div>
                <p className="pass__label">{focusTask.screenTitleHe ?? focusTask.titleHe}</p>
                <ol className="pass__focuses">
                  {focusItems.map((item, i) => {
                    const focus = item?.focus.trim()
                    const step = item?.step.trim()
                    return (
                      <li key={i} className="pass__focus">
                        <span className="pass__focus-n">{i + 1}</span>
                        <div>
                          <p className={`pass__focus-text ${focus ? '' : 'pass__empty'}`} dir="auto">
                            {focus || t.passNotFilled}
                          </p>
                          {mode === 'full' && step && (
                            <p className="pass__focus-step" dir="auto">
                              {t.passFirstStep(step)}
                            </p>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ol>
              </div>
            )}
            {teamTask && (
              <div>
                <p className="pass__label">{teamTask.copy.firstLabelHe}</p>
                {firsts.length === 0 && <p className="pass__empty">{t.passNoPicks}</p>}
                <ol className="pass__focuses">
                  {firsts.map((m, i) => (
                    <li key={m.id} className="pass__focus">
                      <span className="pass__focus-n">{i + 1}</span>
                      <div>
                        <p className="pass__focus-text">
                          <bdi>{m.name}</bdi>
                          {showProfiles && <span className="pass__profile"> · {profileNames(teamTask, m) || t.teamNoProfile}</span>}
                        </p>
                        {(writtenActions(m).length ? writtenActions(m) : [t.passNotFilled]).map((a, k) => (
                          <p key={k} className="pass__focus-step" dir="auto">
                            {a}
                          </p>
                        ))}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
          <ValuesStrip className="pass__strip" />
        </article>
      </div>

      <div className="pass-screen__actions">
        {teamTask && firsts.length > 0 && (
          <label className="pass-screen__option">
            <input
              type="checkbox"
              className="ck"
              checked={showProfiles}
              onChange={(e) => {
                setShowProfiles(e.target.checked)
                pending.current = null // a PNG prepared before the change must not be saved
              }}
            />
            <span>
              {t.passShowProfiles}
              <span className="pass-screen__option-note">{t.passShowProfilesNote}</span>
            </span>
          </label>
        )}
        <button type="button" className="btn btn--primary" onClick={onSave} disabled={busy} aria-busy={busy || undefined}>
          {busy ? <span className="spinner" aria-hidden="true" /> : <DownloadIcon size={20} />}
          {busy ? t.passSaving : t.passSave}
        </button>
        <p className="pass-screen__note">{t.passSaveNote}</p>
      </div>
    </main>
  )
}
