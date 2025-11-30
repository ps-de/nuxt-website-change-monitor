/**
 * API-Endpoint: URLs abrufen
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * GET /api/urls - Gibt alle überwachten URLs zurück
 */

import { getAllUrls } from '../../utils/storage'

export default defineEventHandler(async () => {
  try {
    const urls = await getAllUrls()
    return {
      success: true,
      data: urls
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unbekannter Fehler'
    }
  }
})
