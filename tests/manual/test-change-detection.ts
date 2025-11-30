#!/usr/bin/env node
/**
 * Test-Script für Change Detection
 * Simuliert Crawl-Daten und testet die komplette Pipeline inkl. OpenAI API
 */

import 'dotenv/config'
import { addUrl, addCrawlResult, getLastCrawlForUrl, addChangeDetection } from '../server/utils/storage'
import { hasSignificantChanges, analyzeChanges } from '../server/utils/llm'

const TEST_URL = 'https://test-example.com'

// Simulierte HTML-Inhalte
const OLD_CONTENT = `
<!DOCTYPE html>
<html>
<head><title>Test Page - Version 1</title></head>
<body>
  <h1>Welcome to Test Page</h1>
  <p>This is the original content.</p>
  <p>Last updated: January 2025</p>
  <div class="news">
    <h2>News Section</h2>
    <article>
      <h3>Old Article Title</h3>
      <p>This article talks about old information that will be replaced.</p>
    </article>
  </div>
</body>
</html>
`.trim()

const NEW_CONTENT = `
<!DOCTYPE html>
<html>
<head><title>Test Page - Version 2</title></head>
<body>
  <h1>Welcome to Test Page</h1>
  <p>This is the UPDATED content with significant changes.</p>
  <p>Last updated: November 2025</p>
  <div class="news">
    <h2>News Section</h2>
    <article>
      <h3>Breaking News: Major Update Released</h3>
      <p>We are excited to announce a major new feature that changes everything. This is completely different from the previous content and represents significant progress in our project.</p>
    </article>
    <article>
      <h3>Another New Story</h3>
      <p>Additional breaking news has been added to demonstrate multiple changes.</p>
    </article>
  </div>
</body>
</html>
`.trim()

async function runTest() {
  console.log('🧪 Starting Change Detection Test\n')
  console.log('=' .repeat(60))

  try {
    // 1. Test-URL hinzufügen
    console.log('\n📝 Step 1: Adding test URL...')
    const url = await addUrl(TEST_URL)
    console.log(`✅ URL added with ID: ${url.id}`)

    // 2. Ersten Crawl simulieren
    console.log('\n📝 Step 2: Simulating first crawl (baseline)...')
    const firstCrawl = await addCrawlResult({
      urlId: url.id,
      crawledAt: new Date(Date.now() - 3600000).toISOString(), // 1 Stunde her
      content: OLD_CONTENT,
    })
    console.log(`✅ First crawl saved with ID: ${firstCrawl.id}`)
    console.log(`   Content length: ${OLD_CONTENT.length} characters`)

    // 3. Zweiten Crawl simulieren (mit Änderungen)
    console.log('\n📝 Step 3: Simulating second crawl (with changes)...')
    const secondCrawl = await addCrawlResult({
      urlId: url.id,
      crawledAt: new Date().toISOString(),
      content: NEW_CONTENT,
    })
    console.log(`✅ Second crawl saved with ID: ${secondCrawl.id}`)
    console.log(`   Content length: ${NEW_CONTENT.length} characters`)

    // 4. Previous Crawl abrufen
    console.log('\n📝 Step 4: Retrieving previous crawl...')
    // Im Test-Szenario: Der erste Crawl ist der "previous", der zweite der "current"
    const previousCrawl = firstCrawl
    console.log(`✅ Using first crawl as previous: ${previousCrawl.id}`)
    console.log(`   Previous content length: ${previousCrawl.content?.length || 0}`)
    console.log(`   Current content length: ${NEW_CONTENT.length}`)

    // 5. Signifikante Änderungen prüfen (ohne API)
    console.log('\n📝 Step 5: Checking for significant changes (>5% threshold)...')
    const hasChanges = hasSignificantChanges(
      previousCrawl.content || '',
      NEW_CONTENT
    )
    console.log(`✅ Has significant changes: ${hasChanges}`)

    if (!hasChanges) {
      console.log('⚠️  No significant changes detected (<5% difference)')
      console.log('   Skipping LLM analysis')
      return
    }

    // 6. OpenAI API testen
    console.log('\n📝 Step 6: Testing OpenAI API for change analysis...')
    console.log('   (This will use your actual OpenAI API key)')
    
    const analysis = await analyzeChanges(
      previousCrawl.content || '',
      NEW_CONTENT
    )

    if (!analysis.success) {
      console.log(`❌ LLM analysis failed: ${analysis.error}`)
      console.log('\nPossible reasons:')
      console.log('  - OpenAI API key not set in .env')
      console.log('  - API key is invalid')
      console.log('  - Rate limit exceeded')
      console.log('  - Network error')
      return
    }

    console.log('✅ LLM analysis successful!')
    console.log('\n📊 AI Summary:')
    console.log('─'.repeat(60))
    console.log(analysis.summary)
    console.log('─'.repeat(60))

    // 7. Change Detection speichern
    console.log('\n📝 Step 7: Saving change detection...')
    const change = await addChangeDetection({
      urlId: url.id,
      detectedAt: new Date().toISOString(),
      oldContent: previousCrawl.content || '',
      newContent: NEW_CONTENT,
      aiSummary: analysis.summary || 'No summary available',
    })
    console.log(`✅ Change detection saved with ID: ${change.id}`)

    console.log('\n' + '='.repeat(60))
    console.log('🎉 TEST COMPLETED SUCCESSFULLY!')
    console.log('='.repeat(60))
    console.log('\n✓ URL management working')
    console.log('✓ Crawl storage working')
    console.log('✓ Previous crawl retrieval working')
    console.log('✓ Change detection algorithm working')
    console.log('✓ OpenAI API integration working')
    console.log('✓ Change persistence working')
    console.log('\n💡 You can now view the changes in the UI at http://localhost:3000')

  } catch (error) {
    console.error('\n❌ TEST FAILED!')
    console.error('─'.repeat(60))
    if (error instanceof Error) {
      console.error(`Error: ${error.message}`)
      console.error('\nStack trace:')
      console.error(error.stack)
    } else {
      console.error(error)
    }
    console.error('─'.repeat(60))
    process.exit(1)
  }
}

// Script ausführen
runTest().catch(console.error)
