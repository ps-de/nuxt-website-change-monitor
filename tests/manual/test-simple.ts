#!/usr/bin/env node
/**
 * Einfacher Test für OpenAI API
 * Testet nur die LLM-Funktionalität ohne Storage
 */

import 'dotenv/config'
import { analyzeChanges, hasSignificantChanges } from '../../server/utils/llm'

const OLD_TEXT = 'Die Katze sitzt auf der Matte. Das Wetter ist schön.'
const NEW_TEXT = 'Der Hund liegt auf dem Sofa. Es regnet stark und der Wind ist kalt.'

async function quickTest() {
  console.log('🔍 Quick OpenAI API Test\n')
  
  console.log('📝 Old text:', OLD_TEXT)
  console.log('📝 New text:', NEW_TEXT)
  
  console.log('\n1️⃣  Checking if changes are significant (>5%)...')
  const isSignificant = hasSignificantChanges(OLD_TEXT, NEW_TEXT)
  console.log(`   Result: ${isSignificant ? '✅ YES' : '❌ NO'}`)
  
  if (!isSignificant) {
    console.log('\n⚠️  Changes are not significant enough (<5% difference)')
    return
  }
  
  console.log('\n2️⃣  Calling OpenAI API for analysis...')
  const result = await analyzeChanges(OLD_TEXT, NEW_TEXT)
  
  if (!result.success) {
    console.log(`\n❌ API call failed: ${result.error}`)
    return
  }
  
  console.log('\n✅ API call successful!')
  console.log('\n📊 AI Summary:')
  console.log('─'.repeat(60))
  console.log(result.summary)
  console.log('─'.repeat(60))
  console.log('\n✨ OpenAI API is working correctly!')
}

quickTest().catch((error) => {
  console.error('\n❌ Test failed:', error.message)
  process.exit(1)
})
