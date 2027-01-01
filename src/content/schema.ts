/**
 * Schema for content/program.json.
 *
 * The zod schema runs only at build time (see the validate-program plugin in
 * vite.config.ts). The app imports the types from this file with `import type`,
 * so zod never reaches the browser bundle.
 *
 * Keys that start with "_" (e.g. "_heNote") are editor notes. They are allowed
 * anywhere and ignored. Any other unknown key fails the build, so a typo such as
 * "opensAT" is caught before it ships.
 */
import { z } from 'zod'

/** Removes "_note" keys at every depth before validation. */
const stripNotes = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(stripNotes)
  if (value === null || typeof value !== 'object') return value
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !key.startsWith('_'))
      .map(([key, v]) => [key, stripNotes(v)]),
  )
}

const obj = z.strictObject

const text = z.string().trim().min(1)
const boxColor = z.enum(['red', 'red-light', 'wine', 'white'])
const isoDate = z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'must be an ISO date, e.g. 2027-01-15')

const taskBase = {
  id: z.string().regex(/^[a-z0-9-]+$/, 'lowercase letters, digits and dashes only'),
  titleHe: text,
  /** Title on the task screen when it differs from the hub row title. */
  screenTitleHe: text.optional(),
  /** Extra note after "משימה N מתוך M" on the task screen. */
  screenNoteHe: text.optional(),
  descHe: text,
  introHe: text,
  tagHe: text.optional(),
  box: boxColor,
}

const fieldCopy = obj({ labelHe: text, placeholderHe: text.optional() })

const photoTask = obj({
  ...taskBase,
  type: z.literal('photo'),
  captionEn: text,
  reasonLabelHe: text,
  reasonPlaceholderHe: text.optional(),
})

const valuesTask = obj({
  ...taskBase,
  type: z.literal('values'),
  chipsLabelHe: text,
  inputPlaceholderHe: text.optional(),
})

const textTask = obj({
  ...taskBase,
  type: z.literal('text'),
  promptHe: text,
  placeholderHe: text.optional(),
})

const focusTask = obj({
  ...taskBase,
  type: z.literal('focus'),
  count: z.number().int().min(1).max(5),
  fields: obj({
    focus: fieldCopy,
    success: fieldCopy,
    values: fieldCopy,
    step: fieldCopy,
    stop: fieldCopy,
  }),
})

const slug = z.string().regex(/^[a-z0-9-]+$/, 'lowercase letters, digits and dashes only')

/** Team map: profiles, motivators, ideas and limits are all config, so the program team can change them without code. */
const teamTask = obj({
  ...taskBase,
  type: z.literal('team'),
  maxMembers: z.number().int().min(1).max(8),
  /** How many members the participant picks to start with. */
  firstPicks: z.number().int().min(1).max(8),
  /** Whether one member can have more than one profile. */
  multiProfile: z.boolean(),
  profiles: z
    .array(
      obj({
        id: slug,
        labelHe: text,
        icon: z.enum(['person', 'cap', 'star', 'battery']),
        tone: z.enum(['blue', 'cyan', 'orange', 'grey', 'soft']),
        /** What may drive people with this profile. Saved answers refer to these ids: never rename or reuse one. */
        motivators: z.array(obj({ id: slug, labelHe: text })).min(1).max(6),
      }),
    )
    .min(2),
  /** How many action lines each person gets. One is enough to complete the person. */
  actionCount: z.number().int().min(1).max(5),
  ideas: z.array(
    obj({
      titleHe: text,
      textHe: text,
      icon: z.enum(['trophy', 'megaphone', 'key', 'people', 'heart', 'chat']),
      tone: z.enum(['orange', 'cyan', 'blue', 'purple', 'red', 'green']),
    }),
  ),
  copy: obj({
    emptyIntroHe: text,
    doneIntroHe: text,
    addTitleHe: text,
    addHintHe: text,
    nameLabelHe: text,
    privacyHe: text,
    profileQuestionHe: text,
    motivatorsTitleHe: text,
    motivatorsHintHe: text,
    motivatorsEmptyHe: text,
    otherLabelHe: text,
    actionLabelHe: text,
    ideasTitleHe: text,
    ideasSubtitleHe: text,
    planTitleHe: text,
    planIntroHe: text,
    insightLabelHe: text,
    firstLabelHe: text,
  }),
})

export const TaskSchema = z.discriminatedUnion('type', [photoTask, valuesTask, textTask, focusTask, teamTask])

const groupActivity = obj({
  id: z.string().min(1),
  titleHe: text,
  descHe: text,
  url: z.url({ protocol: /^https$/ }),
})

export const SessionSchema = obj({
  n: z.number().int().min(1),
  en: text,
  he: text,
  subtitleHe: text,
  status: z.enum(['open', 'locked']),
  opensAt: isoDate.optional(),
  tasks: z.array(TaskSchema),
  groupActivities: z.array(groupActivity),
  checklistTitleEn: text.optional(),
  checklistTitleHe: text.optional(),
  checklist: z.array(text),
})

const programShape = obj({
  program: obj({
    client: text,
    name: text,
    titleHe: text,
    introHe: text,
    privacyTitleHe: text,
    privacyBodyHe: text,
    nameLabelHe: text,
    namePlaceholderHe: text,
    startCtaHe: text,
    languageNoteHe: text,
    passDestinationHe: text,
    focusMode: z.enum(['full', 'short']),
  }),
  values: z.array(text).min(3),
  sessions: z.array(SessionSchema).min(1),
})

const checkedProgram = programShape.superRefine((program, ctx) => {
  program.sessions.forEach((s, i) => {
    if (s.n !== i + 1) {
      ctx.addIssue({ code: 'custom', path: ['sessions', i, 'n'], message: `sessions must be numbered 1..N in order; expected ${i + 1}` })
    }
    const ids = new Set<string>()
    s.tasks.forEach((t, j) => {
      if (ids.has(t.id)) ctx.addIssue({ code: 'custom', path: ['sessions', i, 'tasks', j, 'id'], message: `duplicate task id "${t.id}"` })
      ids.add(t.id)
      if (t.type === 'team') {
        for (const [key, list] of [
          ['profiles', t.profiles.map((p) => p.id)],
          ['motivators', ['other', ...t.profiles.flatMap((p) => p.motivators.map((m) => m.id))]],
        ] as const) {
          if (new Set(list).size !== list.length) {
            ctx.addIssue({ code: 'custom', path: ['sessions', i, 'tasks', j, 'profiles'], message: `${key}: ids must be unique ("other" is reserved)` })
          }
        }
      }
    })
    if (s.status === 'open' && s.tasks.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['sessions', i, 'tasks'], message: 'an open session needs at least one task' })
    }
  })
  if (new Set(program.values).size !== program.values.length) {
    ctx.addIssue({ code: 'custom', path: ['values'], message: 'values must be unique' })
  }
})

export const ProgramSchema = z.preprocess(stripNotes, checkedProgram)

export type Program = z.output<typeof checkedProgram>
export type Session = z.output<typeof SessionSchema>
export type Task = z.output<typeof TaskSchema>
export type TaskType = Task['type']
export type PhotoTask = Extract<Task, { type: 'photo' }>
export type ValuesTask = Extract<Task, { type: 'values' }>
export type TextTask = Extract<Task, { type: 'text' }>
export type FocusTask = Extract<Task, { type: 'focus' }>
export type TeamTask = Extract<Task, { type: 'team' }>
export type GroupActivity = Session['groupActivities'][number]
export type BoxColor = Task['box']
export type FocusMode = Program['program']['focusMode']
