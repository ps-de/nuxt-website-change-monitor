/**
 * LLM Service für Website-Change-Monitor
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Nutzt OpenAI GPT-4 um Änderungen zwischen zwei Textversionen
 * zu analysieren und prägnant zusammenzufassen
 */

import OpenAI from 'openai'

export interface ChangeAnalysis {
  success: boolean
  summary?: string
  error?: string
}

/**
 * Analysiert Änderungen zwischen zwei Textversionen mittels LLM
 * 
 * @param oldContent - Alter Textinhalt
 * @param newContent - Neuer Textinhalt
 * @returns ChangeAnalysis mit Zusammenfassung oder Fehlermeldung
 */
export async function analyzeChanges(
  oldContent: string,
  newContent: string
): Promise<ChangeAnalysis> {
  try {
    // API-Key prüfen
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey || apiKey === 'sk-your-api-key-here') {
      return {
        success: false,
        error: 'OpenAI API-Key nicht konfiguriert. Bitte OPENAI_API_KEY in .env setzen.'
      }
    }

    // OpenAI Client initialisieren
    const openai = new OpenAI({
      apiKey: apiKey
    })

    // Texte kürzen falls zu lang (max 8000 Zeichen pro Text)
    const maxLength = 8000
    const truncatedOld = oldContent.length > maxLength 
      ? oldContent.substring(0, maxLength) + '...[gekürzt]'
      : oldContent
    const truncatedNew = newContent.length > maxLength
      ? newContent.substring(0, maxLength) + '...[gekürzt]'
      : newContent

    // LLM-Anfrage mit strukturiertem Prompt
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'Du bist ein Assistent zur Analyse von Website-Änderungen. Deine Aufgabe ist es, Änderungen zwischen zwei Textversionen prägnant und verständlich zusammenzufassen. Konzentriere dich auf wesentliche inhaltliche Änderungen. Ignoriere reine Formatierungs- oder Whitespace-Änderungen.'
        },
        {
          role: 'user',
          content: `Analysiere die Änderungen zwischen diesen zwei Textversionen:

ALTE VERSION:
${truncatedOld}

NEUE VERSION:
${truncatedNew}

Gib eine prägnante, verständliche Zusammenfassung der wichtigsten Änderungen (max. 200 Wörter).`
        }
      ],
      temperature: 0.3,
      max_tokens: 500
    }, {
      timeout: 30000 // 30 Sekunden Timeout
    })

    const summary = completion.choices[0]?.message?.content?.trim()

    if (!summary) {
      return {
        success: false,
        error: 'LLM hat keine Antwort generiert'
      }
    }

    return {
      success: true,
      summary
    }

  } catch (error) {
    // Spezifische Fehlerbehandlung für OpenAI Errors
    if (error instanceof OpenAI.APIError) {
      if (error.status === 401) {
        return {
          success: false,
          error: 'OpenAI API-Key ungültig'
        }
      }
      if (error.status === 429) {
        return {
          success: false,
          error: 'OpenAI Rate-Limit erreicht. Bitte später erneut versuchen.'
        }
      }
      if (error.status === 500) {
        return {
          success: false,
          error: 'OpenAI Server-Fehler. Bitte später erneut versuchen.'
        }
      }
      return {
        success: false,
        error: `OpenAI API-Fehler: ${error.message}`
      }
    }

    // Timeout-Fehler
    if ((error as Error).name === 'AbortError' || (error as Error).message?.includes('timeout')) {
      return {
        success: false,
        error: 'Zeitüberschreitung bei der LLM-Anfrage'
      }
    }

    // Generischer Fehler
    return {
      success: false,
      error: `LLM-Fehler: ${error instanceof Error ? error.message : 'Unbekannt'}`
    }
  }
}

/**
 * Prüft ob sich zwei Texte signifikant unterscheiden
 * Verwendet mehrere Heuristiken für bessere Erkennung
 */
export function hasSignificantChanges(oldContent: string, newContent: string): boolean {
  // Identische Inhalte
  if (oldContent === newContent) {
    return false
  }

  // Normalisierte Texte vergleichen (Whitespace ignorieren)
  const normalizeText = (text: string) => text.replace(/\s+/g, ' ').trim().toLowerCase()
  const normalizedOld = normalizeText(oldContent)
  const normalizedNew = normalizeText(newContent)

  if (normalizedOld === normalizedNew) {
    return false
  }

  // Strategie 1: Längenunterschied (mindestens 5%)
  const lengthDiff = Math.abs(normalizedOld.length - normalizedNew.length)
  const lengthChangePercent = (lengthDiff / Math.max(normalizedOld.length, normalizedNew.length)) * 100
  
  if (lengthChangePercent >= 5) {
    return true
  }

  // Strategie 2: Content-Overlap-Check (bei ähnlicher Länge)
  // Berechne wie viel des alten Contents im neuen fehlt
  const oldWords = new Set(normalizedOld.split(/\s+/))
  const newWords = new Set(normalizedNew.split(/\s+/))
  
  let removedWords = 0
  let addedWords = 0
  
  oldWords.forEach(word => {
    if (!newWords.has(word)) removedWords++
  })
  
  newWords.forEach(word => {
    if (!oldWords.has(word)) addedWords++
  })
  
  const totalWords = Math.max(oldWords.size, newWords.size)
  const changeRatio = ((removedWords + addedWords) / totalWords) * 100
  
  // Wenn mehr als 10% der Wörter geändert wurden, ist es signifikant
  return changeRatio >= 10
}
