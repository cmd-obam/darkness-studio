import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

/** GitHub Pages project site. Keep this in sync with public/404.html. */
export const githubPagesBase = '/darkness-studio/'

export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? githubPagesBase : '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/tests/setup.ts',
  },
}))
