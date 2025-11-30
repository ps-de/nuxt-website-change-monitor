/**
 * Tests für LLM Service
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Testet die KI-Vergleichslogik mit Mock-LLM
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { analyzeChanges, hasSignificantChanges } from '../server/utils/llm'

// Mock für OpenAI
const mockCreate = vi.fn()
const MockAPIError = class extends Error {
  status: number
  constructor(status: number, error: any, message: string, headers: any) {
    super(message)
    this.status = status
    this.name = 'APIError'
  }
}

vi.mock('openai', () => {
  return {
    default: class MockOpenAI {
      chat = {
        completions: {
          create: mockCreate
        }
      }
      static APIError = MockAPIError
    }
  }
})

describe('LLM Service', () => {
  const originalEnv = process.env.OPENAI_API_KEY

  beforeEach(() => {
    vi.clearAllMocks()
    process.env.OPENAI_API_KEY = 'sk-test-key-12345'
  })

  afterEach(() => {
    process.env.OPENAI_API_KEY = originalEnv
  })

  describe('analyzeChanges', () => {
    it('sollte Änderungen erfolgreich analysieren', async () => {
      mockCreate.mockResolvedValueOnce({
        choices: [{
          message: {
            content: 'Die Hauptüberschrift wurde von "Alt" zu "Neu" geändert.'
          }
        }]
      })

      const result = await analyzeChanges(
        'Alte Version des Textes',
        'Neue Version des Textes'
      )

      expect(result.success).toBe(true)
      expect(result.summary).toContain('geändert')
    })

    it('sollte fehlenden API-Key erkennen', async () => {
      process.env.OPENAI_API_KEY = undefined

      const result = await analyzeChanges('alt', 'neu')

      expect(result.success).toBe(false)
      expect(result.error).toContain('API-Key nicht konfiguriert')
    })

    it('sollte ungültigen API-Key erkennen', async () => {
      process.env.OPENAI_API_KEY = 'sk-your-api-key-here'

      const result = await analyzeChanges('alt', 'neu')

      expect(result.success).toBe(false)
      expect(result.error).toContain('API-Key nicht konfiguriert')
    })

    it('sollte OpenAI API-Fehler behandeln', async () => {
      const mockError = new MockAPIError(
        401,
        { error: { message: 'Invalid API key' } } as any,
        'Unauthorized',
        new Headers()
      )

      mockCreate.mockRejectedValueOnce(mockError)

      const result = await analyzeChanges('alt', 'neu')

      expect(result.success).toBe(false)
      expect(result.error).toContain('ungültig')
    })

    it('sollte Rate-Limit-Fehler behandeln', async () => {
      const mockError = new MockAPIError(
        429,
        { error: { message: 'Rate limit exceeded' } } as any,
        'Too Many Requests',
        new Headers()
      )

      mockCreate.mockRejectedValueOnce(mockError)

      const result = await analyzeChanges('alt', 'neu')

      expect(result.success).toBe(false)
      expect(result.error).toContain('Rate-Limit')
    })

    it('sollte lange Texte kürzen', async () => {
      const longText = 'x'.repeat(10000)
      
      mockCreate.mockResolvedValueOnce({
        choices: [{
          message: {
            content: 'Text wurde gekürzt analysiert'
          }
        }]
      })

      const result = await analyzeChanges(longText, longText)

      expect(result.success).toBe(true)
      
      // Prüfen ob create aufgerufen wurde
      expect(mockCreate).toHaveBeenCalled()
      const callArgs = mockCreate.mock.calls[0][0]
      const userMessage = callArgs.messages[1].content
      expect(userMessage).toContain('[gekürzt]')
    })
  })

  describe('hasSignificantChanges', () => {
    it('sollte identische Texte als nicht-signifikant erkennen', () => {
      const text = 'Dies ist ein Test'
      expect(hasSignificantChanges(text, text)).toBe(false)
    })

    it('sollte Whitespace-Unterschiede ignorieren', () => {
      const text1 = 'Dies ist   ein    Test'
      const text2 = 'Dies ist ein Test'
      expect(hasSignificantChanges(text1, text2)).toBe(false)
    })

    it('sollte Groß-/Kleinschreibung ignorieren', () => {
      const text1 = 'DIES IST EIN TEST'
      const text2 = 'dies ist ein test'
      expect(hasSignificantChanges(text1, text2)).toBe(false)
    })

    it('sollte signifikante inhaltliche Änderungen erkennen', () => {
      const text1 = 'Dies ist der alte Text'
      const text2 = 'Dies ist der komplett neue und anders formulierte Text mit viel mehr Inhalt'
      expect(hasSignificantChanges(text1, text2)).toBe(true)
    })

    it('sollte kleine Änderungen unter 5% als nicht-signifikant erkennen', () => {
      const text1 = 'Dies ist ein sehr langer Text mit vielen Wörtern. '.repeat(10)
      const text2 = text1 + 'Zusatz'
      // Zusatz ist < 5% der Gesamtlänge
      expect(hasSignificantChanges(text1, text2)).toBe(false)
    })

    it('sollte Änderungen über 5% als signifikant erkennen', () => {
      const text1 = 'Kurzer Text'
      const text2 = 'Kurzer Text mit deutlich mehr Inhalt und vielen weiteren Wörtern'
      expect(hasSignificantChanges(text1, text2)).toBe(true)
    })
  })
})
