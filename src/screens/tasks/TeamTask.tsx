import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { BatteryLowIcon, CapIcon, PersonIcon, PlusIcon, StarIcon } from '../../art/icons'
import { BackButton } from '../../components/BackButton'
import { Dialog } from '../../components/Dialog'
import { useToast } from '../../components/Toast'
import { fieldDir } from '../../components/fieldDir'
import type { Session, TeamTask as TeamTaskConfig } from '../../content/schema'
import { goBack, navigate, paths } from '../../router'
import { isMemberDone, memberSteps } from '../../storage/completion'
import type { TeamMember } from '../../storage/journal'
import { useJournal } from '../../storage/JournalProvider'
import { missingText, profileNames, teamInsight } from '../../storage/team'
import { t } from '../../strings.he'
import { TaskHeader } from './TaskHeader'
import './TeamTask.css'

type Profile = TeamTaskConfig['profiles'][number]
type LeverState = 'has' | 'missing' | undefined

const PLAN = 'plan'
/** Names sit inside a 58px circle on the map. */
const NAME_MAX = 8
const icons = { person: PersonIcon, cap: CapIcon, star: StarIcon, battery: BatteryLowIcon }

const newId = () => `m-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

type Props = { session: Session; index: number; task: TeamTaskConfig }

/** Team map: the map itself, one screen per person, and the work plan, each with its own address. */
export function TeamTask({ session, index, task, view }: Props & { view?: string }) {
  const { getTask, setTask } = useJournal()
  const members = getTask(session.n, task.id, 'team')?.members ?? []
  const save = (next: TeamMember[]) => setTask(session.n, task.id, { type: 'team', members: next })
  const common = { session, index, task, members, save }

  if (!view) return <MapView {...common} />
  if (view === PLAN) return <PlanView {...common} />
  return <MemberView key={view} {...common} id={view} />
}

type ViewProps = Props & { members: TeamMember[]; save: (next: TeamMember[]) => void }

/* ── The map ──────────────────────────────────────── */

function MapView({ session, index, task, members, save }: ViewProps) {
  const [adding, setAdding] = useState(false)
  const n = members.length
  const done = members.filter((m) => isMemberDone(task, m)).length
  const nextOpen = members.find((m) => !isMemberDone(task, m))
  const canAdd = n < task.maxMembers

  // Everyone sits at the same distance from the centre: position carries no meaning.
  const slots = Math.min(task.maxMembers, Math.max(n + 1, 6))
  const at = (i: number): CSSProperties => {
    const p = slotPoint(i, slots)
    return { left: `${(p.x / MAP_W) * 100}%`, top: `${(p.y / MAP_H) * 100}%` }
  }
  const open = (m: TeamMember) => navigate(paths.task(session.n, task.id, m.id))

  function onNext() {
    if (n === 0) setAdding(true)
    else if (nextOpen) open(nextOpen)
    else navigate(paths.task(session.n, task.id, PLAN))
  }

  return (
    <main className="screen">
      <TaskHeader session={session} index={index} task={n ? task : { ...task, introHe: task.copy.emptyIntroHe }} />
      <div className="screen-body team">
        <div className="team-map">
          <svg className="team-map__lines" viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden="true" focusable="false">
            <circle cx={CX} cy={CY} r={R} />
            {members.map((m, i) => {
              const p = slotPoint(i, slots)
              return <path key={m.id} d={`M${CX} ${CY}L${p.x} ${p.y}`} />
            })}
          </svg>
          <span className="team-map__me">{t.teamMe}</span>
          {Array.from({ length: Math.max(0, slots - n - 1) }, (_, k) => (
            <span key={k} className="team-map__ghost" style={at(n + 1 + k)} aria-hidden="true" />
          ))}
          {members.map((m, i) => {
            const complete = isMemberDone(task, m)
            return (
              <button
                key={m.id}
                type="button"
                className={`team-node ${complete ? 'team-node--done' : ''}`}
                style={at(i)}
                aria-label={t.teamNodeLabel(m.name, profileNames(task, m) || t.teamNoProfile, complete)}
                onClick={() => open(m)}
              >
                <Ring task={task} states={task.levers.map((l) => m.levers[l.id])} />
                <span className="team-node__name" dir="auto">
                  {m.name}
                </span>
                <span className="team-node__badges">
                  {task.profiles
                    .filter((p) => m.profiles.includes(p.id))
                    .map((p) => (
                      <ProfileMark key={p.id} profile={p} size={24} />
                    ))}
                </span>
              </button>
            )
          })}
          {canAdd && (
            <button type="button" className="team-map__add tap" style={at(n)} aria-label={t.teamAddMember} onClick={() => setAdding(true)}>
              <PlusIcon />
            </button>
          )}
        </div>

        <section className="team-legend" aria-label={t.teamLegendTitle}>
          <div className="team-legend__top">
            <Ring task={task} states={task.levers.map((_, i) => (i === task.levers.length - 1 ? 'missing' : 'has'))} numbered />
            <div>
              <p className="team-legend__title">{t.teamLegendTitle}</p>
              <p>{task.levers.map((l, i) => `${i + 1} ${l.labelHe}`).join(' · ')}</p>
              <p>{t.teamLegendBody}</p>
            </div>
          </div>
          <ul className="team-legend__profiles">
            {task.profiles.map((p) => (
              <li key={p.id}>
                <ProfileMark profile={p} size={24} />
                {p.labelHe}
              </li>
            ))}
          </ul>
        </section>

        <p className="empty-note">{t.teamProgress(done, n)}</p>
        <button type="button" className="btn btn--primary" onClick={onNext}>
          {n === 0 ? t.teamAddFirst : nextOpen ? t.teamNext(nextOpen.name) : t.teamToPlan}
        </button>
      </div>
      <AddSheet task={task} members={members} save={save} open={adding} onClose={() => setAdding(false)} />
    </main>
  )
}

function AddSheet({ task, members, save, open, onClose }: Pick<ViewProps, 'task' | 'members' | 'save'> & { open: boolean; onClose: () => void }) {
  const [draft, setDraft] = useState('')
  const toast = useToast()
  const c = task.copy

  /** Adds the typed name. Returns false when the map is full. */
  function commit(): boolean {
    const name = draft.trim()
    if (!name) return true
    if (members.length >= task.maxMembers) {
      toast.show(t.teamFull(task.maxMembers))
      return false
    }
    save([...members, { id: newId(), name, profiles: [], levers: {}, action: '', first: false }])
    setDraft('')
    return true
  }
  function onSubmit(e: FormEvent) {
    e.preventDefault()
    commit()
  }
  function finish() {
    // A name typed but not yet added is kept, not lost.
    if (!commit()) setDraft('')
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} labelledBy="team-add-title" variant="sheet">
      <form className="team-add" onSubmit={onSubmit}>
        <div>
          <h2 id="team-add-title" className="team-add__title">
            {c.addTitleHe}
          </h2>
          <p className="empty-note">{c.addHintHe}</p>
        </div>
        <label className="label">
          {c.nameLabelHe}
          <span className="team-add__row">
            <input
              className="fld"
              type="text"
              maxLength={NAME_MAX}
              autoComplete="off"
              dir={fieldDir(draft)}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="btn btn--secondary">
              {t.teamAdd}
            </button>
          </span>
        </label>
        {members.length > 0 && (
          <div className="tags">
            {members.map((m) => (
              <span key={m.id} className="tag" dir="auto">
                {m.name}
              </span>
            ))}
          </div>
        )}
        <p className="empty-note">{c.privacyHe}</p>
        <button type="button" className="btn btn--primary" onClick={finish}>
          {t.teamFinishAdding}
        </button>
      </form>
    </Dialog>
  )
}

/* ── One person ───────────────────────────────────── */

function MemberView({ session, task, members, save, id }: ViewProps & { id: string }) {
  const toast = useToast()
  const [confirming, setConfirming] = useState(false)
  const i = members.findIndex((m) => m.id === id)
  const member = members[i]
  const mapPath = paths.task(session.n, task.id)
  const missing = !member

  // An old link to someone no longer on the map (or just removed) lands on the map.
  useEffect(() => {
    if (missing) navigate(mapPath, { replace: true })
  }, [missing, mapPath])
  if (!member) return null

  const c = task.copy
  const update = (patch: Partial<TeamMember>) => save(members.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  const states = task.levers.map((l) => member.levers[l.id])
  const steps = memberSteps(task, member)
  const needs = [...new Set(task.profiles.filter((p) => member.profiles.includes(p.id)).flatMap((p) => p.needsHe))]
  const nextOpen = [...members.slice(i + 1), ...members.slice(0, i)].find((m) => !isMemberDone(task, m))

  function toggleProfile(p: Profile) {
    const on = member.profiles.includes(p.id)
    if (on) update({ profiles: member.profiles.filter((x) => x !== p.id) })
    else update({ profiles: task.multiProfile ? [...member.profiles, p.id] : [p.id] })
  }
  function setLever(leverId: string, value: 'has' | 'missing') {
    const levers = { ...member.levers }
    if (levers[leverId] === value) delete levers[leverId]
    else levers[leverId] = value
    update({ levers })
  }
  function addNeed(need: string) {
    const now = member.action.trim()
    update({ action: !now ? `${need}: ` : now.endsWith(':') ? `${now.slice(0, -1)}, ${need}: ` : `${now}, ${need}` })
  }
  function remove() {
    save(members.filter((m) => m.id !== id))
    toast.show(t.teamRemoved(member.name))
  }

  return (
    <main className="screen">
      <div className="screen-head">
        <BackButton fallback={mapPath} label={t.teamBackToMap} />
        <div className="task-head__row">
          <div className="task-head__titles">
            <p className="eyebrow">{t.teamMemberOf(i + 1, members.length)}</p>
            <h1 className="screen-title">
              <bdi>{member.name}</bdi>
            </h1>
          </div>
          <span className={`team-ring-box ${steps === 3 ? 'team-ring-box--done' : ''}`} role="img" aria-label={t.teamSteps(steps)}>
            <Ring task={task} states={states} />
            <span className="team-ring-box__n" dir="ltr">
              {steps}/3
            </span>
          </span>
        </div>
      </div>

      <div className="screen-body team-member">
        <section aria-labelledby="team-q1">
          <h2 id="team-q1" className="team-q">
            {c.profileQuestionHe}
          </h2>
          {task.multiProfile && <p className="empty-note">{t.teamMultiHint}</p>}
          <div className="team-profiles">
            {task.profiles.map((p) => (
              <button
                key={p.id}
                type="button"
                className="team-profile tap"
                aria-pressed={member.profiles.includes(p.id)}
                onClick={() => toggleProfile(p)}
              >
                <ProfileMark profile={p} size={36} />
                {p.labelHe}
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="team-q2">
          <h2 id="team-q2" className="team-q">
            {c.leversQuestionHe}
          </h2>
          {task.levers.map((l, k) => (
            <div key={l.id} className="team-lever" role="group" aria-labelledby={`team-lever-${l.id}`}>
              <span id={`team-lever-${l.id}`} className="team-lever__label">
                {k + 1}. {l.labelHe}
              </span>
              <button type="button" className="team-lever__btn tap" aria-pressed={member.levers[l.id] === 'has'} onClick={() => setLever(l.id, 'has')}>
                {t.teamHas}
              </button>
              <button
                type="button"
                className="team-lever__btn team-lever__btn--missing tap"
                aria-pressed={member.levers[l.id] === 'missing'}
                onClick={() => setLever(l.id, 'missing')}
              >
                {t.teamMissing}
              </button>
            </div>
          ))}
        </section>

        <section>
          <label className="team-action">
            <span className="team-q">{c.actionLabelHe}</span>
            <textarea
              className="fld"
              rows={3}
              dir={fieldDir(member.action)}
              placeholder={c.actionPlaceholderHe}
              value={member.action}
              onChange={(e) => update({ action: e.target.value })}
            />
          </label>
          {needs.length > 0 && (
            <>
              <p className="empty-note team-needs__hint">{c.needsHintHe}</p>
              <div className="chips">
                {needs.map((need) => (
                  <button key={need} type="button" className="chip" onClick={() => addNeed(need)}>
                    {need}
                  </button>
                ))}
              </div>
            </>
          )}
        </section>

        <div className="team-member__actions">
          {/* Replaces this entry, so Back always returns to where the round started. */}
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => navigate(paths.task(session.n, task.id, nextOpen?.id ?? PLAN), { replace: true, dir: 'forward' })}
          >
            {nextOpen ? t.teamNext(nextOpen.name) : t.teamToPlan}
          </button>
          <button type="button" className="team-member__remove tap" onClick={() => setConfirming(true)}>
            {t.teamRemove}
          </button>
        </div>
      </div>

      <Dialog open={confirming} onClose={() => setConfirming(false)} labelledBy="team-remove-title">
        <h2 id="team-remove-title" className="team-q">
          {t.teamRemoveTitle(member.name)}
        </h2>
        <p>{t.teamRemoveBody}</p>
        <div className="team-remove__actions">
          <button type="button" className="btn btn--primary" onClick={remove}>
            {t.teamRemoveCta}
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => setConfirming(false)}>
            {t.cancel}
          </button>
        </div>
      </Dialog>
    </main>
  )
}

/* ── The work plan ────────────────────────────────── */

function PlanView({ session, task, members, save }: ViewProps) {
  const toast = useToast()
  const c = task.copy
  const picked = members.filter((m) => m.first).length
  const insight = teamInsight(task, members)

  function toggle(m: TeamMember) {
    if (!m.first && picked >= task.firstPicks) {
      toast.show(t.teamPicksFull(task.firstPicks))
      return
    }
    save(members.map((x) => (x.id === m.id ? { ...x, first: !x.first } : x)))
  }

  return (
    <main className="screen">
      <div className="screen-head">
        <BackButton fallback={paths.task(session.n, task.id)} label={t.teamBackToMap} />
        <p className="eyebrow" aria-live="polite">
          {t.teamPicked(picked, task.firstPicks)}
        </p>
        <h1 className="screen-title">{c.planTitleHe}</h1>
        <p className="screen-intro">{c.planIntroHe}</p>
      </div>
      <div className="screen-body team-plan">
        {insight && (
          <div className="team-insight" data-theme="negative">
            <p className="empty-note">{c.insightLabelHe}</p>
            <p className="team-insight__text">{insight}</p>
          </div>
        )}
        {members.length === 0 && <p>{t.teamPlanEmpty}</p>}
        {members.map((m) => (
          <article key={m.id} className={`card team-card ${m.first ? 'team-card--first' : ''}`}>
            <div className="team-card__top">
              <div>
                <h2 className="team-q">
                  <bdi>{m.name}</bdi>
                </h2>
                <p className="empty-note">{profileNames(task, m) || t.teamNoProfile}</p>
              </div>
              <button type="button" className="team-card__pick tap" aria-pressed={m.first} aria-label={`${t.teamPick}: ${m.name}`} onClick={() => toggle(m)}>
                {m.first ? t.teamPickedLabel : t.teamPick}
              </button>
            </div>
            <p className="team-card__missing">
              <b>{t.teamMissing}:</b> {missingText(task, m)}
            </p>
            <button type="button" className="team-card__action tap" onClick={() => navigate(paths.task(session.n, task.id, m.id))}>
              <span className="section-label">{c.actionLabelHe}</span>
              <span dir="auto">{m.action.trim() || t.teamCompleteAction}</span>
            </button>
          </article>
        ))}
        {members.length === 0 ? (
          <button type="button" className="btn btn--primary" onClick={() => goBack(paths.task(session.n, task.id))}>
            {t.teamBackToMap}
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={() => navigate(paths.pass(session.n))}>
            {t.teamFinish}
          </button>
        )}
      </div>
    </main>
  )
}

/* ── Drawing ──────────────────────────────────────── */

const MAP_W = 350
const MAP_H = 344
const CX = 175
const CY = 174
const R = 124

function slotPoint(i: number, count: number) {
  const a = ((-90 - (i * 360) / count) * Math.PI) / 180
  return { x: +(CX + R * Math.cos(a)).toFixed(1), y: +(CY + R * Math.sin(a)).toFixed(1) }
}

/** Lever arcs run clockwise from the top, leaving a gap there for the profile badges. */
function arcAngles(count: number) {
  const gap = 10
  const top = 50
  const len = (360 - top - gap * (count - 1)) / count
  return Array.from({ length: count }, (_, i) => ({ from: -90 + top / 2 + i * (len + gap), len }))
}
const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180
  return `${(40 + r * Math.cos(a)).toFixed(2)} ${(40 + r * Math.sin(a)).toFixed(2)}`
}

function Ring({ task, states, numbered }: { task: TeamTaskConfig; states: LeverState[]; numbered?: boolean }) {
  return (
    <svg className="team-ring" width="80" height="80" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <circle className="team-ring__ground" cx="40" cy="40" r="40" />
      {!numbered && <circle className="team-ring__core" cx="40" cy="40" r="29" />}
      {arcAngles(task.levers.length).map(({ from, len }, i) => (
        <path
          key={i}
          className={`team-ring__arc team-ring__arc--${states[i] ?? 'open'}`}
          d={`M${polar(from, 35)}A35 35 0 ${len > 180 ? 1 : 0} 1 ${polar(from + len, 35)}`}
        />
      ))}
      {numbered &&
        arcAngles(task.levers.length).map(({ from, len }, i) => {
          const [x, y] = polar(from + len / 2, 21).split(' ')
          return (
            <text key={i} className="team-ring__n" x={x} y={Number(y) + 5} textAnchor="middle">
              {i + 1}
            </text>
          )
        })}
    </svg>
  )
}

function ProfileMark({ profile, size }: { profile: Profile; size: number }) {
  const Glyph = icons[profile.icon]
  return (
    <span className={`team-mark team-mark--${profile.tone}`} style={{ inlineSize: size, blockSize: size }} aria-hidden="true">
      <Glyph size={Math.round(size * 0.6)} strokeWidth={size < 30 ? 2.3 : 1.8} />
    </span>
  )
}
