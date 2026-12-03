import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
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
  plugins: [validateProgram(), react()],
  build: {
    target: ['es2022', 'safari16'],
    assetsInlineLimit: 0,
  },
})
