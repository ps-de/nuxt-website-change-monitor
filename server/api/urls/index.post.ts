/**
 * API-Endpoint: URL hinzufügen
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * POST /api/urls - Fügt eine neue URL zur Überwachung hinzu
 */

import { addUrl } from '../../utils/storage'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    if (!body.url) {
      throw createError({
        statusCode: 400,
        message: 'URL ist erforderlich'
      })
    }

    // URL-Validierung
    try {
      const parsedUrl = new URL(body.url)
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Nur HTTP und HTTPS URLs werden unterstützt')
      }
    } catch (err) {
      throw createError({
        statusCode: 400,
        message: 'Ungültige URL'
      })
    }

    const newUrl = await addUrl(body.url)
    
    return {
      success: true,
      data: newUrl
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error
    }
    throw createError({
      statusCode: 500,
      message: error instanceof Error ? error.message : 'Interner Server-Fehler'
    })
  }
})
