/**
 * Rate Limiting Middleware für Website-Change-Monitor
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Schützt API-Endpunkte vor Missbrauch durch Request-Begrenzung
 */

import { RateLimitError } from '../utils/errors'
import { logger } from '../utils/logger'
import { env } from '../utils/env'

interface RateLimitEntry {
  count: number
  resetTime: number
}

class RateLimiter {
  private store = new Map<string, RateLimitEntry>()
  private readonly enabled: boolean
  private readonly maxRequests: number
  private readonly windowMs: number

  constructor() {
    this.enabled = env.rateLimitEnabled ?? true
    this.maxRequests = env.rateLimitRequests ?? 100
    this.windowMs = (env.rateLimitWindow ?? 900) * 1000 // Sekunden zu Millisekunden
    
    // Cleanup-Intervall für alte Einträge
    if (this.enabled) {
      setInterval(() => this.cleanup(), 60000) // Jede Minute
    }
  }

  /**
   * Prüft und aktualisiert Rate Limit für einen Client
   */
  check(identifier: string): void {
    if (!this.enabled) {
      return
    }

    const now = Date.now()
    const entry = this.store.get(identifier)

    // Neuer Client oder Reset-Zeit überschritten
    if (!entry || now > entry.resetTime) {
      this.store.set(identifier, {
        count: 1,
        resetTime: now + this.windowMs
      })
      return
    }

    // Limit überschritten
    if (entry.count >= this.maxRequests) {
      const retryAfter = Math.ceil((entry.resetTime - now) / 1000)
      logger.warn('Rate limit exceeded', { identifier, retryAfter })
      
      throw new RateLimitError(
        `Rate Limit überschritten. Bitte versuchen Sie es in ${retryAfter} Sekunden erneut.`,
        retryAfter
      )
    }

    // Request zählen
    entry.count++
  }

  /**
   * Gibt aktuelle Statistiken für einen Client zurück
   */
  getStats(identifier: string): { remaining: number; resetTime: number } | null {
    const entry = this.store.get(identifier)
    if (!entry) {
      return null
    }

    return {
      remaining: Math.max(0, this.maxRequests - entry.count),
      resetTime: entry.resetTime
    }
  }

  /**
   * Löscht alte Einträge aus dem Store
   */
  private cleanup(): void {
    const now = Date.now()
    let cleaned = 0

    for (const [key, entry] of this.store.entries()) {
      if (now > entry.resetTime) {
        this.store.delete(key)
        cleaned++
      }
    }

    if (cleaned > 0) {
      logger.debug('Rate limiter cleanup', { cleaned, remaining: this.store.size })
    }
  }

  /**
   * Gibt Cache-Statistiken zurück
   */
  getCacheStats() {
    return {
      entries: this.store.size,
      enabled: this.enabled,
      maxRequests: this.maxRequests,
      windowMs: this.windowMs
    }
  }

  /**
   * Setzt Rate Limit für einen Client zurück
   */
  reset(identifier: string): void {
    this.store.delete(identifier)
  }

  /**
   * Löscht alle Rate Limit Einträge
   */
  resetAll(): void {
    this.store.clear()
  }
}

// Singleton-Instanz
const rateLimiter = new RateLimiter()

/**
 * Extrahiert Client-Identifier aus Request
 */
function getClientIdentifier(event: any): string {
  // IP-Adresse priorisieren
  const forwarded = event.node.req.headers['x-forwarded-for']
  if (forwarded) {
    return Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0]
  }

  // Fallback auf Socket-Adresse
  return event.node.req.socket.remoteAddress || 'unknown'
}

/**
 * Nuxt Event Handler Middleware
 */
export default defineEventHandler((event) => {
  // Rate Limiting nur für API-Routes
  if (!event.path?.startsWith('/api/')) {
    return
  }

  const identifier = getClientIdentifier(event)
  
  try {
    rateLimiter.check(identifier)
    
    // Füge Rate-Limit-Headers hinzu
    const stats = rateLimiter.getStats(identifier)
    if (stats) {
      event.node.res.setHeader('X-RateLimit-Limit', rateLimiter.getCacheStats().maxRequests.toString())
      event.node.res.setHeader('X-RateLimit-Remaining', stats.remaining.toString())
      event.node.res.setHeader('X-RateLimit-Reset', new Date(stats.resetTime).toISOString())
    }
  } catch (error) {
    if (error instanceof RateLimitError) {
      event.node.res.statusCode = 429
      if (error.retryAfter) {
        event.node.res.setHeader('Retry-After', error.retryAfter.toString())
      }
      return {
        success: false,
        error: {
          message: error.message,
          statusCode: 429,
          code: 'RATE_LIMIT_EXCEEDED'
        }
      }
    }
    throw error
  }
})

/**
 * Exportiere Limiter für Tests/Admin
 */
export { rateLimiter }
