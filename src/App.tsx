import { useEffect, useRef, type ReactNode } from 'react'
import { Masthead } from './components/Masthead'
import { ToastProvider, useToast } from './components/Toast'
import { getSession, isSessionOpen } from './content/program'
import { navigate, parseHash, paths, useHash, type Route } from './router'
import { JourneyScreen } from './screens/JourneyScreen'
import { PassScreen } from './screens/PassScreen'
import { SessionScreen } from './screens/SessionScreen'
import { TaskScreen } from './screens/TaskScreen'
import { WelcomeScreen } from './screens/WelcomeScreen'
import { JournalProvider, useJournal } from './storage/JournalProvider'
import { t } from './strings.he'

const supportsViewTransitions = typeof document !== 'undefined' && 'startViewTransition' in document

export function App() {
  return (
    <ToastProvider>
      <JournalProvider>
        <Screens />
      </JournalProvider>
    </ToastProvider>
  )
}

/** Where a route should really go, given the journal and session locks. */
function resolve(route: Route, hash: string, hasJournal: boolean, onboarding: boolean): { redirect?: string; message?: string } {
  if (!hasJournal) return route.name === 'welcome' ? {} : { redirect: paths.welcome() }
  switch (route.name) {
    case 'journey':
      // The bare app URL shows My journey; give it its canonical hash.
      return hash === paths.journey() ? {} : { redirect: paths.journey() }
    case 'welcome':
      // While onboarding, the Welcome screen sails the ship out and then navigates itself.
      return onboarding ? {} : { redirect: paths.journey() }
    case 'notFound':
      return { redirect: paths.journey() }
    case 'session':
    case 'task':
    case 'pass': {
      if (route.name === 'pass' && route.n === undefined) return {}
      const s = getSession(route.n!)
      if (!s) return { redirect: paths.journey() }
      if (!isSessionOpen(s)) return { redirect: paths.journey(), message: t.sessionLocked }
      if (route.name === 'task') {
        const task = s.tasks.find((x) => x.id === route.taskId)
        if (!task) return { redirect: paths.session(s.n) }
        // Only the team map has inner views.
        if (route.view && task.type !== 'team') return { redirect: paths.task(s.n, task.id) }
      }
      return {}
    }
    default:
      return {}
  }
}

function Screens() {
  const { ready, journal } = useJournal()
  const toast = useToast()
  const hash = useHash()
  const route = parseHash(hash)
  // True when the app was opened with a saved journal. Reset when the journal is
  // cleared, so a fresh onboarding is never cut short by the welcome redirect.
  const openedWithJournal = useRef<boolean | null>(null)
  if (ready && openedWithJournal.current === null) openedWithJournal.current = !!journal
  if (ready && !journal) openedWithJournal.current = false
  const onboarding = openedWithJournal.current === false

  const { redirect, message } = ready ? resolve(route, hash, !!journal, onboarding) : {}

  useEffect(() => {
    if (!redirect) return
    navigate(redirect, { replace: true })
    if (message) toast.show(message)
  }, [redirect, message, toast])

  if (!ready) return <div className="screen" aria-busy="true" />

  let screen: ReactNode
  if (redirect) screen = null
  else if (!journal || route.name === 'welcome') screen = <WelcomeScreen />
  else if (route.name === 'journey') screen = <JourneyScreen />
  else if (route.name === 'session') screen = <SessionScreen n={route.n} />
  else if (route.name === 'task') screen = <TaskScreen n={route.n} taskId={route.taskId} view={route.view} />
  else if (route.name === 'pass') screen = <PassScreen n={route.n} />
  else screen = null

  // Every screen after Welcome sits under the program masthead. It lives outside the
  // keyed wrapper, so it is not rebuilt (and the ship keeps sailing) between screens.
  const showMasthead = !!journal && route.name !== 'welcome'
  const dir = document.documentElement.dataset.nav
  return (
    <>
      {showMasthead && <Masthead />}
      <div
        key={hash}
        className="screen-wrap"
        data-enter={!supportsViewTransitions && (dir === 'forward' || dir === 'back') ? dir : undefined}
      >
        {screen}
      </div>
    </>
  )
}
