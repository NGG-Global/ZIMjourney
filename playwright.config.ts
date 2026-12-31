import { defineConfig } from '@playwright/test'

/**
 * Three production builds are served: the real one (focusMode from program.json,
 * "full"), a test-only build with VITE_FOCUS_MODE_OVERRIDE=short, so both focus
 * modes are covered without editing content, and one with session 2 opened
 * (VITE_OPEN_SESSIONS_OVERRIDE=2) while program.json still keeps it locked.
 */
export default defineConfig({
  testDir: 'e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  reporter: 'list',
  use: {
    viewport: { width: 390, height: 844 },
    locale: 'he-IL',
    trace: 'off',
  },
  webServer: [
    {
      command: 'npm run build && npx vite preview --port 4173 --strictPort',
      url: 'http://localhost:4173/',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'VITE_FOCUS_MODE_OVERRIDE=short npx vite build --outDir dist-short && npx vite preview --outDir dist-short --port 4174 --strictPort --bypass-lock',
      url: 'http://localhost:4174/',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'VITE_OPEN_SESSIONS_OVERRIDE=2 npx vite build --outDir dist-session2 && npx vite preview --outDir dist-session2 --port 4175 --strictPort --bypass-lock',
      url: 'http://localhost:4175/',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
  projects: [
    { name: 'full', use: { baseURL: 'http://localhost:4173/' }, testIgnore: /(short|team)\.spec\.ts/ },
    { name: 'short', use: { baseURL: 'http://localhost:4174/' }, testMatch: /short\.spec\.ts/ },
    { name: 'session2', use: { baseURL: 'http://localhost:4175/' }, testMatch: /team\.spec\.ts/ },
  ],
})
