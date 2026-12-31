import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { z } from 'zod'
import { ProgramSchema } from './src/content/schema.ts'

const programFile = fileURLToPath(new URL('./content/program.json', import.meta.url))

/** Fails the build (and dev start) when content/program.json does not match the schema. */
function validateProgram(): Plugin {
  const check = () => {
    let raw: unknown
    try {
      raw = JSON.parse(readFileSync(programFile, 'utf8'))
    } catch (err) {
      throw new Error(`content/program.json is not valid JSON: ${(err as Error).message}`)
    }
    const result = ProgramSchema.safeParse(raw)
    if (!result.success) {
      throw new Error(`content/program.json is invalid:\n${z.prettifyError(result.error)}`)
    }
    for (const s of result.data.sessions) {
      if (s.status === 'locked' && s.opensAt && s.tasks.length === 0) {
        console.warn(`[program.json] session ${s.n} has opensAt ${s.opensAt} but no tasks yet: it will open empty on that date.`)
      }
    }
  }
  return {
    name: 'zim:validate-program',
    buildStart() {
      this.addWatchFile(programFile)
      check()
    },
    handleHotUpdate(ctx) {
      if (ctx.file === programFile) check()
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [
    validateProgram(),
    react(),
    VitePWA({
      // Opening the app always shows the newest version (public/sw-latest.js). A page that
      // is already open moves to it on My journey only (src/pwa/update.ts).
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      scope: './',
      base: './',
      includeAssets: ['icons/apple-touch-icon.png', 'icons/favicon-48.png'],
      manifest: {
        id: './',
        name: 'ZIM Lead Beyond · יומן המסע שלי',
        short_name: 'יומן המסע',
        description: 'יומן המסע האישי של תכנית ZIM Lead Beyond. נשמר רק בטלפון.',
        lang: 'he',
        dir: 'rtl',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FFFFFF',
        theme_color: '#002D72',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,webmanifest}'],
        globIgnores: ['**/node_modules/**/*', 'sw-latest.js'],
        importScripts: ['./sw-latest.js'],
        skipWaiting: true,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
      },
    }),
  ],
  build: {
    target: ['es2022', 'safari16'],
    assetsInlineLimit: 0,
  },
})
