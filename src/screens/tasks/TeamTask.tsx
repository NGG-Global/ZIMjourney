import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import {
  BatteryLowIcon,
  CapIcon,
  ChatIcon,
  HeartIcon,
  KeyIcon,
  MegaphoneIcon,
  PeopleIcon,
  PersonIcon,
  PlusIcon,
  StarIcon,
  TrophyIcon,
} from '../../art/icons'
import { BackButton } from '../../components/BackButton'
import { Dialog } from '../../components/Dialog'
import { useToast } from '../../components/Toast'
import { fieldDir } from '../../components/fieldDir'
import type { Session, TeamTask as TeamTaskConfig } from '../../content/schema'
import { navigate, paths, returnTo } from '../../router'
import { isMemberDone, memberSteps, motivatorsFor } from '../../storage/completion'
import type { TeamMember } from '../../storage/journal'
import { useJournal } from '../../storage/JournalProvider'
import { missingText, profileNames, teamInsight, writtenActions } from '../../storage/team'
import { t } from '../../strings.he'
import { TaskHeader } from './TaskHeader'
import './TeamTask.css'

type Profile = TeamTaskConfig['profiles'][number]

const PLAN = 'plan'
/** Names sit inside a 58px circle on the map. */
const NAME_MAX = 8
const ideaIcons = { trophy: TrophyIcon, megaphone: MegaphoneIcon, key: KeyIcon, people: PeopleIcon, heart: HeartIcon, chat: ChatIcon }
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
      <TaskHeader session={session} index={index} task={{ ...task, introHe: n === 0 ? task.copy.emptyIntroHe : nextOpen ? task.introHe : task.copy.doneIntroHe }} />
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
                <span className="team-node__disc" aria-hidden="true" />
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
    save([...members, { id: newId(), name, profiles: [], levers: {}, otherText: '', actions: [], first: false }])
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
  const steps = memberSteps(task, member)
  const motivators = motivatorsFor(task, member)
  const rest = { replace: true, dir: 'forward' } as const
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
  function setAction(k: number, value: string) {
    update({ actions: Array.from({ length: Math.max(task.actionCount, member.actions.length) }, (_, x) => (x === k ? value : (member.actions[x] ?? ''))) })
  }
  function remove() {
    save(members.filter((m) => m.id !== id))
    toast.show(t.teamRemoved(member.name))
  }

  return (
    <main className="screen">
      <div className="screen-head">
        <BackButton fallback={mapPath} label={t.teamBackToMap} />
        <p className="eyebrow">
          {t.teamMemberOf(i + 1, members.length)} · {t.teamSteps(steps)}
        </p>
        <h1 className="screen-title">
          <bdi>{member.name}</bdi>
        </h1>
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
            {c.motivatorsTitleHe}
          </h2>
          <p className="empty-note">{motivators.length ? c.motivatorsHintHe : c.motivatorsEmptyHe}</p>
          {motivators.map((l) => (
            <div key={l.id} className="team-lever" role="group" aria-labelledby={`team-lever-${l.id}`}>
              <span id={`team-lever-${l.id}`} className="team-lever__label">
                {l.labelHe}
              </span>
              <HasMissing value={member.levers[l.id]} onPick={(v) => setLever(l.id, v)} />
            </div>
          ))}
          {motivators.length > 0 && (
            <div className="team-lever" role="group" aria-label={c.otherLabelHe}>
              <input
                className="fld team-lever__other"
                type="text"
                aria-label={t.teamOtherLabel}
                placeholder={t.teamOtherPlaceholder}
                maxLength={40}
                autoComplete="off"
                dir={fieldDir(member.otherText)}
                value={member.otherText}
                onChange={(e) => update({ otherText: e.target.value })}
              />
              <HasMissing value={member.levers.other} onPick={(v) => setLever('other', v)} />
            </div>
          )}
        </section>

        <section aria-labelledby="team-q3">
          <h2 id="team-q3" className="team-q">
            {c.actionLabelHe}
          </h2>
          <ol className="team-actions">
            {Array.from({ length: task.actionCount }, (_, k) => (
              <li key={k}>
                <span className="team-actions__n" aria-hidden="true">
                  {k + 1}
                </span>
                <textarea
                  className="fld"
                  rows={2}
                  aria-label={t.teamActionN(k + 1)}
                  dir={fieldDir(member.actions[k] ?? '')}
                  value={member.actions[k] ?? ''}
                  onChange={(e) => setAction(k, e.target.value)}
                />
              </li>
            ))}
          </ol>
        </section>

        {task.ideas.length > 0 && (
          <section aria-labelledby="team-ideas">
            <h2 id="team-ideas" className="team-q">
              {c.ideasTitleHe}
            </h2>
            <p className="empty-note">{c.ideasSubtitleHe}</p>
            <ul className="team-ideas">
              {task.ideas.map((idea) => {
                const Glyph = ideaIcons[idea.icon]
                return (
                  <li key={idea.titleHe} className={`team-idea team-idea--${idea.tone}`}>
                    <span className="team-idea__disc" aria-hidden="true">
                      <Glyph size={20} strokeWidth={1.8} />
                    </span>
                    <span className="team-idea__title">{idea.titleHe}</span>
                    <span className="team-idea__text">{idea.textHe}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <div className="team-member__actions">
          {/* Each step replaces this entry, so Back always returns to where the round started. */}
          {nextOpen ? (
            <>
              <button type="button" className="btn btn--primary" onClick={() => navigate(paths.task(session.n, task.id, nextOpen.id), rest)}>
                {t.teamNext(nextOpen.name)}
              </button>
              <button type="button" className="btn btn--secondary" onClick={() => returnTo(mapPath)}>
                {t.teamShowMap}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn--primary" onClick={() => returnTo(mapPath)}>
                {t.teamShowMap}
              </button>
              <button type="button" className="btn btn--secondary" onClick={() => navigate(paths.task(session.n, task.id, PLAN), rest)}>
                {t.teamToPlan}
              </button>
            </>
          )}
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
              {writtenActions(m).length ? (
                writtenActions(m).map((a, k) => (
                  <span key={k} className="team-card__line" dir="auto">
                    {a}
                  </span>
                ))
              ) : (
                <span>{t.teamCompleteAction}</span>
              )}
            </button>
          </article>
        ))}
        {members.length > 0 && (
          <button type="button" className="btn btn--primary" onClick={() => navigate(paths.pass(session.n))}>
            {t.teamFinish}
          </button>
        )}
        <button type="button" className={`btn ${members.length ? 'btn--secondary' : 'btn--primary'}`} onClick={() => returnTo(paths.task(session.n, task.id))}>
          {t.teamShowMap}
        </button>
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

function HasMissing({ value, onPick }: { value: 'has' | 'missing' | undefined; onPick: (v: 'has' | 'missing') => void }) {
  return (['has', 'missing'] as const).map((v) => (
    <button key={v} type="button" className={`team-lever__btn team-lever__btn--${v} tap`} aria-pressed={value === v} onClick={() => onPick(v)}>
      {v === 'has' ? t.teamHas : t.teamMissing}
    </button>
  ))
}

function ProfileMark({ profile, size }: { profile: Profile; size: number }) {
  const Glyph = icons[profile.icon]
  return (
    <span className={`team-mark team-mark--${profile.tone}`} style={{ inlineSize: size, blockSize: size }} aria-hidden="true">
      <Glyph size={Math.round(size * 0.6)} strokeWidth={size < 30 ? 2.3 : 1.8} />
    </span>
  )
}
