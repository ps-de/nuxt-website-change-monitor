/**
 * API-Endpoint: URL crawlen
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * POST /api/crawl/[id] - Crawlt eine URL und speichert das Ergebnis
 * Bei erneutem Crawl wird automatisch ein Change-Detection durchgeführt
 */

import { crawlUrl } from '../../utils/crawler'
import { analyzeChanges, hasSignificantChanges } from '../../utils/llm'
import { 
  getAllUrls, 
  updateUrlLastCrawled, 
  addCrawlResult,
  getLastCrawlForUrl,
  addChangeDetection
} from '../../utils/storage'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    
    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'URL-ID ist erforderlich'
      })
    }

    // URL finden
    const urls = await getAllUrls()
    const url = urls.find(u => u.id === id)
    
    if (!url) {
      throw createError({
        statusCode: 404,
        message: 'URL nicht gefunden'
      })
    }

    // URL crawlen
    const crawlResult = await crawlUrl(url.url)
    const now = new Date().toISOString()

    if (!crawlResult.success) {
      // Fehler beim Crawling
      await addCrawlResult({
        urlId: id,
        crawledAt: now,
        content: '',
        error: crawlResult.error
      })

      return {
        success: false,
        error: crawlResult.error
      }
    }

    // Prüfen ob vorheriger Crawl existiert (VOR dem Speichern des neuen!)
    const previousCrawl = await getLastCrawlForUrl(id)
    console.log('Previous crawl found:', previousCrawl ? 'yes' : 'no')
    if (previousCrawl) {
      console.log('Previous content length:', previousCrawl.content?.length)
      console.log('New content length:', crawlResult.content!.length)
    }

    // Crawl-Ergebnis speichern
    const savedCrawl = await addCrawlResult({
      urlId: id,
      crawledAt: now,
      content: crawlResult.content!
    })

    await updateUrlLastCrawled(id, now)

    let changeDetection = null

    if (previousCrawl && previousCrawl.content) {
      // Prüfen ob signifikante Änderungen vorliegen
      const hasChanges = hasSignificantChanges(previousCrawl.content, crawlResult.content!)
      console.log('Has significant changes:', hasChanges)
      
      if (hasChanges) {
        console.log('Starting LLM analysis...')
        // LLM-Analyse durchführen
        const analysis = await analyzeChanges(previousCrawl.content, crawlResult.content!)
        console.log('LLM analysis result:', analysis.success ? 'success' : 'failed', analysis.error)
        
        if (analysis.success) {
          changeDetection = await addChangeDetection({
            urlId: id,
            detectedAt: now,
            oldContent: previousCrawl.content,
            newContent: crawlResult.content!,
            aiSummary: analysis.summary!
          })
          console.log('Change detection saved:', changeDetection.id)
        } else {
          // LLM-Fehler loggen aber nicht zum Fehler machen
          console.error('LLM-Analyse fehlgeschlagen:', analysis.error)
        }
      }
    }

    return {
      success: true,
      data: {
        crawl: savedCrawl,
        changeDetection: changeDetection,
        hasChanges: changeDetection !== null
      }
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
