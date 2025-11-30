/**
 * Tests für Crawler Utility
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Testet die Crawling-Funktionalität mit Mock-HTTP-Requests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { crawlUrl } from '../server/utils/crawler'

// Mock für fetch
global.fetch = vi.fn()

describe('Crawler Utility', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sollte erfolgreich HTML-Inhalt crawlen', async () => {
    const mockHtml = `
      <!DOCTYPE html>
      <html>
        <head><title>Test</title></head>
        <body>
          <h1>Willkommen</h1>
          <p>Dies ist ein Test-Inhalt.</p>
          <script>console.log('test')</script>
        </body>
      </html>
    `

    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Map([['content-type', 'text/html']]),
      text: async () => mockHtml
    })

    const result = await crawlUrl('https://example.com')

    expect(result.success).toBe(true)
    expect(result.content).toContain('Willkommen')
    expect(result.content).toContain('Test-Inhalt')
    expect(result.content).not.toContain('console.log') // Script sollte entfernt sein
    expect(result.statusCode).toBe(200)
  })

  it('sollte HTTP-Fehler behandeln', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      headers: new Map()
    })

    const result = await crawlUrl('https://example.com/not-found')

    expect(result.success).toBe(false)
    expect(result.error).toContain('404')
    expect(result.error).toContain('Not Found')
    expect(result.statusCode).toBe(404)
  })

  it('sollte Netzwerkfehler behandeln', async () => {
    ;(global.fetch as any).mockRejectedValueOnce(
      new TypeError('fetch failed')
    )

    const result = await crawlUrl('https://example.com')

    expect(result.success).toBe(false)
    expect(result.error).toContain('Netzwerkfehler')
  })

  it('sollte Timeout-Fehler behandeln', async () => {
    ;(global.fetch as any).mockImplementationOnce(() => 
      new Promise((resolve) => {
        setTimeout(() => resolve({
          ok: true,
          status: 200,
          headers: new Map(),
          text: async () => '<html><body>Test</body></html>'
        }), 15000) // Länger als Timeout
      })
    )

    const result = await crawlUrl('https://example.com', 100)

    expect(result.success).toBe(false)
    expect(result.error).toContain('Zeitüberschreitung')
  }, 10000) // Test-Timeout erhöhen)

  it('sollte ungültige URLs ablehnen', async () => {
    const result = await crawlUrl('ftp://example.com')

    expect(result.success).toBe(false)
    expect(result.error).toContain('HTTP und HTTPS')
  })

  it('sollte nicht-HTML Content-Types ablehnen', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Map([['content-type', 'application/json']]),
      text: async () => '{"test": true}'
    })

    const result = await crawlUrl('https://api.example.com/data.json')

    expect(result.success).toBe(false)
    expect(result.error).toContain('Content-Type')
  })

  it('sollte Whitespace normalisieren', async () => {
    const mockHtml = `
      <html>
        <body>
          <p>Text   mit     viel      Whitespace</p>
          
          
          <p>Und  Zeilenumbrüchen</p>
        </body>
      </html>
    `

    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Map([['content-type', 'text/html']]),
      text: async () => mockHtml
    })

    const result = await crawlUrl('https://example.com')

    expect(result.success).toBe(true)
    expect(result.content).not.toMatch(/\s{2,}/) // Kein doppeltes Whitespace
  })
})
