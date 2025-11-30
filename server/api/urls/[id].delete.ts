/**
 * API-Endpoint: URL löschen
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * DELETE /api/urls/[id] - Löscht eine überwachte URL
 */

import { deleteUrl } from '../../utils/storage'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    
    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'URL-ID ist erforderlich'
      })
    }

    const deleted = await deleteUrl(id)
    
    if (!deleted) {
      throw createError({
        statusCode: 404,
        message: 'URL nicht gefunden'
      })
    }

    return {
      success: true,
      message: 'URL erfolgreich gelöscht'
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
