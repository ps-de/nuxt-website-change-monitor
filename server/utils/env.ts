/**
 * Environment Configuration & Validation für Website-Change-Monitor
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Validiert und typisiert Umgebungsvariablen für sichere Nutzung
 */

import { ConfigurationError } from './errors'

export interface EnvironmentConfig {
  // Runtime
  nodeEnv: 'development' | 'production' | 'test'
  port: number
  host: string
  
  // OpenAI
  openaiApiKey: string
  
  // Optional Features
  logLevel?: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL'
  rateLimitEnabled?: boolean
  rateLimitRequests?: number
  rateLimitWindow?: number // in Sekunden
}

/**
 * Validiert eine erforderliche Umgebungsvariable
 */
function requireEnv(key: string): string {
  const value = process.env[key]
  if (!value) {
    throw new ConfigurationError(
      `Erforderliche Umgebungsvariable ${key} ist nicht gesetzt`,
      key
    )
  }
  return value
}

/**
 * Holt eine optionale Umgebungsvariable mit Default
 */
function getEnv(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue
}

/**
 * Konvertiert String zu Number mit Validierung
 */
function parseNumber(value: string, key: string): number {
  const num = parseInt(value, 10)
  if (isNaN(num)) {
    throw new ConfigurationError(
      `Umgebungsvariable ${key} muss eine Zahl sein, ist aber: ${value}`,
      key
    )
  }
  return num
}

/**
 * Konvertiert String zu Boolean
 */
function parseBoolean(value: string): boolean {
  return value.toLowerCase() === 'true' || value === '1'
}

/**
 * Validiert Node Environment
 */
function validateNodeEnv(env: string): 'development' | 'production' | 'test' {
  if (env === 'development' || env === 'production' || env === 'test') {
    return env
  }
  throw new ConfigurationError(
    `NODE_ENV muss 'development', 'production' oder 'test' sein, ist aber: ${env}`,
    'NODE_ENV'
  )
}

/**
 * Validiert Log Level
 */
function validateLogLevel(level?: string): 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL' | undefined {
  if (!level) return undefined
  
  const validLevels = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL']
  const upper = level.toUpperCase()
  
  if (validLevels.includes(upper)) {
    return upper as any
  }
  
  throw new ConfigurationError(
    `LOG_LEVEL muss einer von ${validLevels.join(', ')} sein, ist aber: ${level}`,
    'LOG_LEVEL'
  )
}

/**
 * Lädt und validiert die Konfiguration
 */
function loadConfig(): EnvironmentConfig {
  // Node Environment
  const nodeEnv = validateNodeEnv(getEnv('NODE_ENV', 'development'))
  
  // Server-Konfiguration
  const port = parseNumber(getEnv('PORT', '3000'), 'PORT')
  const host = getEnv('HOST', '0.0.0.0')
  
  // OpenAI API Key
  let openaiApiKey = process.env.OPENAI_API_KEY || ''
  
  // In Production ist der Key erforderlich
  if (nodeEnv === 'production' && !openaiApiKey) {
    throw new ConfigurationError(
      'OPENAI_API_KEY ist in Production erforderlich',
      'OPENAI_API_KEY'
    )
  }
  
  // In Development Warnung ausgeben
  if (nodeEnv === 'development' && !openaiApiKey) {
    console.warn('⚠️  OPENAI_API_KEY nicht gesetzt - LLM-Features werden nicht funktionieren')
    openaiApiKey = 'not-configured' // Placeholder für Development
  }
  
  // Optionale Konfigurationen
  const logLevel = validateLogLevel(process.env.LOG_LEVEL)
  const rateLimitEnabled = parseBoolean(getEnv('RATE_LIMIT_ENABLED', 'true'))
  const rateLimitRequests = parseNumber(getEnv('RATE_LIMIT_REQUESTS', '100'), 'RATE_LIMIT_REQUESTS')
  const rateLimitWindow = parseNumber(getEnv('RATE_LIMIT_WINDOW', '900'), 'RATE_LIMIT_WINDOW') // 15 Min

  return {
    nodeEnv,
    port,
    host,
    openaiApiKey,
    logLevel,
    rateLimitEnabled,
    rateLimitRequests,
    rateLimitWindow
  }
}

/**
 * Validiert die Konfiguration beim Import
 */
export const env: EnvironmentConfig = loadConfig()

/**
 * Gibt Konfigurations-Übersicht aus (ohne Secrets)
 */
export function printConfig(): void {
  console.log('📋 Configuration:')
  console.log(`   Environment: ${env.nodeEnv}`)
  console.log(`   Host: ${env.host}`)
  console.log(`   Port: ${env.port}`)
  console.log(`   OpenAI API Key: ${env.openaiApiKey ? '✓ configured' : '✗ missing'}`)
  console.log(`   Log Level: ${env.logLevel || 'INFO (default)'}`)
  console.log(`   Rate Limiting: ${env.rateLimitEnabled ? `✓ ${env.rateLimitRequests} req/${env.rateLimitWindow}s` : '✗ disabled'}`)
}
