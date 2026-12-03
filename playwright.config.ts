import { defineConfig } from '@playwright/test'

/**
 * Two production builds are served: the real one (focusMode from program.json,
 * "full") and a test-only build with VITE_FOCUS_MODE_OVERRIDE=short, so both
 * focus modes are covered without editing content.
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
  ],
  projects: [
    { name: 'full', use: { baseURL: 'http://localhost:4173/' }, testIgnore: /short\.spec\.ts/ },
    { name: 'short', use: { baseURL: 'http://localhost:4174/' }, testMatch: /short\.spec\.ts/ },
  ],
})
