#!/usr/bin/env node
/**
 * Simuliert einen LLM-API-Fehler
 * Testet wie die Anwendung reagiert, wenn OpenAI nicht erreichbar ist
 */

import 'dotenv/config'
import { addUrl, addCrawlResult, getLastCrawlForUrl, addChangeDetection } from '../server/utils/storage'

const TEST_URL = 'https://test-llm-error.com'

// Simulierte HTML-Inhalte mit signifikanten Unterschieden
const OLD_CONTENT = `
<!DOCTYPE html>
<html>
<head><title>Original Version</title></head>
<body>
  <h1>Welcome</h1>
  <p>This is the original content that will change.</p>
</body>
</html>
`.trim()

const NEW_CONTENT = `
<!DOCTYPE html>
<html>
<head><title>Updated Version</title></head>
<body>
  <h1>Welcome to the NEW VERSION</h1>
  <p>This is COMPLETELY DIFFERENT content with major changes that should trigger LLM analysis.</p>
  <p>Additional paragraph to ensure >5% difference.</p>
</body>
</html>
`.trim()

async function simulateLLMFailure() {
  console.log('🧪 Simulating LLM API Failure\n')
  console.log('=' .repeat(60))

  try {
    // 1. Test-URL hinzufügen
    console.log('\n📝 Step 1: Adding test URL...')
    const url = await addUrl(TEST_URL)
    console.log(`✅ URL added with ID: ${url.id}`)

    // 2. Ersten Crawl simulieren
    console.log('\n📝 Step 2: Simulating first crawl...')
    const firstCrawl = await addCrawlResult({
      urlId: url.id,
      crawledAt: new Date(Date.now() - 3600000).toISOString(),
      content: OLD_CONTENT,
    })
    console.log(`✅ First crawl saved`)

    // 3. Zweiten Crawl simulieren (mit Änderungen)
    console.log('\n📝 Step 3: Simulating second crawl with changes...')
    const secondCrawl = await addCrawlResult({
      urlId: url.id,
      crawledAt: new Date().toISOString(),
      content: NEW_CONTENT,
    })
    console.log(`✅ Second crawl saved`)

    // 4. Change Detection OHNE LLM speichern (simuliert API-Fehler)
    console.log('\n📝 Step 4: Saving change detection WITHOUT LLM analysis...')
    console.log('   (Simulating: OpenAI API is unreachable)')
    
    const change = await addChangeDetection({
      urlId: url.id,
      detectedAt: new Date().toISOString(),
      oldContent: OLD_CONTENT,
      newContent: NEW_CONTENT,
      aiSummary: 'LLM-Analyse fehlgeschlagen: OpenAI API nicht erreichbar. Rate limit überschritten oder Netzwerkfehler.',
    })
    console.log(`✅ Change detection saved with error message: ${change.id}`)

    console.log('\n' + '='.repeat(60))
    console.log('🎉 SIMULATION COMPLETED!')
    console.log('='.repeat(60))
    console.log('\n💡 Check the UI at http://localhost:3000')
    console.log('   You should see a change entry with an error message')
    console.log('   instead of a proper AI analysis.')

  } catch (error) {
    console.error('\n❌ SIMULATION FAILED!')
    console.error(error)
    process.exit(1)
  }
}

simulateLLMFailure().catch(console.error)
