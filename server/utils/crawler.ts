/**
 * Crawler Utility für Website-Change-Monitor
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Implementiert robustes Web-Scraping mit Error Handling
 * für Netzwerkfehler, Timeouts und nicht erreichbare Seiten
 */

import * as cheerio from 'cheerio'

export interface WebCrawlResult {
  success: boolean
  content?: string
  error?: string
  statusCode?: number
}

/**
 * Crawlt eine URL und extrahiert den Textinhalt
 * 
 * @param url - Die zu crawlende URL
 * @param timeoutMs - Timeout in Millisekunden (Standard: 10000)
 * @returns WebCrawlResult mit Inhalt oder Fehlermeldung
 */
export async function crawlUrl(url: string, timeoutMs: number = 10000): Promise<WebCrawlResult> {
  try {
    // URL-Validierung
    const parsedUrl = new URL(url)
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return {
        success: false,
        error: 'Nur HTTP und HTTPS URLs werden unterstützt'
      }
    }

    // Fetch mit Timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    let response: Response
    try {
      response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Website-Change-Monitor/1.0',
          'Accept': 'text/html,application/xhtml+xml'
        }
      })
    } finally {
      clearTimeout(timeoutId)
    }

    // HTTP Status prüfen
    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        statusCode: response.status
      }
    }

    // Content-Type prüfen
    const contentType = response.headers.get('content-type')
    if (contentType && !contentType.includes('text/html')) {
      return {
        success: false,
        error: `Ungültiger Content-Type: ${contentType}. Nur HTML wird unterstützt.`
      }
    }

    // HTML parsen und Text extrahieren
    const html = await response.text()
    const $ = cheerio.load(html)

    // Unnötige Elemente entfernen
    $('script').remove()
    $('style').remove()
    $('noscript').remove()
    $('iframe').remove()
    $('nav').remove()
    $('header').remove()
    $('footer').remove()

    // Text extrahieren und normalisieren
    let text = $('body').text()
    
    // Whitespace normalisieren
    text = text
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .trim()

    if (!text || text.length < 10) {
      return {
        success: false,
        error: 'Kein verwertbarer Textinhalt gefunden'
      }
    }

    return {
      success: true,
      content: text,
      statusCode: response.status
    }

  } catch (error) {
    // Spezifische Fehlerbehandlung
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return {
        success: false,
        error: 'Netzwerkfehler: Server nicht erreichbar'
      }
    }

    if ((error as Error).name === 'AbortError') {
      return {
        success: false,
        error: `Zeitüberschreitung: Server antwortete nicht innerhalb von ${timeoutMs}ms`
      }
    }

    if (error instanceof Error && error.message.includes('Invalid URL')) {
      return {
        success: false,
        error: 'Ungültige URL'
      }
    }

    // Generischer Fehler
    return {
      success: false,
      error: `Unerwarteter Fehler: ${error instanceof Error ? error.message : 'Unbekannt'}`
    }
  }
}
