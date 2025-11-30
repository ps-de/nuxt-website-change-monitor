/**
 * API-Endpoint: Änderungen abrufen
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * GET /api/changes - Gibt alle erkannten Änderungen zurück
 * Optional: Query-Parameter urlId für spezifische URL
 */

import { getAllChanges, getChangesForUrl } from '../../utils/storage'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const urlId = query.urlId as string | undefined

    let changes
    if (urlId) {
      changes = await getChangesForUrl(urlId)
    } else {
      changes = await getAllChanges()
    }

    return {
      success: true,
      data: changes
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unbekannter Fehler'
    }
  }
})
