import { parseHash, useHash } from './router'
import { ShellScreen } from './screens/ShellScreen'

export function App() {
  const route = parseHash(useHash())
  // Milestone 1: every route renders the scaffold shell. Real screens arrive in milestone 2.
  return <ShellScreen route={route} />
}
