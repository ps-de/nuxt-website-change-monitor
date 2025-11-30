/**
 * Vitest Konfiguration für Website-Change-Monitor
 * Erstellt mit GitHub Copilot
 */

import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  test: {
    environment: 'node',
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        '.nuxt/',
        '.output/',
        'tests/',
        '**/*.config.*',
        '**/*.d.ts'
      ]
    }
  }
})
