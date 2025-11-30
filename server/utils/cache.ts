/**
 * Storage Cache für Website-Change-Monitor
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * In-Memory-Cache für häufig gelesene Daten zur Performance-Optimierung
 */

interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number // Time to live in milliseconds
}

class StorageCache {
  private cache = new Map<string, CacheEntry<any>>()
  private readonly defaultTTL = 60000 // 60 Sekunden

  /**
   * Holt Daten aus dem Cache
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }

    // Prüfen ob Cache abgelaufen ist
    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    return entry.data as T
  }

  /**
   * Speichert Daten im Cache
   */
  set<T>(key: string, data: T, ttl?: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttl ?? this.defaultTTL
    })
  }

  /**
   * Löscht einen Cache-Eintrag
   */
  delete(key: string): void {
    this.cache.delete(key)
  }

  /**
   * Löscht alle Cache-Einträge
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * Invalidiert alle Cache-Einträge die mit einem Prefix beginnen
   */
  invalidatePrefix(prefix: string): void {
    const keys = Array.from(this.cache.keys())
    keys.forEach(key => {
      if (key.startsWith(prefix)) {
        this.cache.delete(key)
      }
    })
  }

  /**
   * Gibt Cache-Statistiken zurück
   */
  getStats() {
    const now = Date.now()
    const entries = Array.from(this.cache.entries())
    const valid = entries.filter(([_, entry]) => now - entry.timestamp <= entry.ttl).length
    const expired = entries.length - valid

    return {
      total: entries.length,
      valid,
      expired
    }
  }
}

// Singleton-Instanz
export const storageCache = new StorageCache()

// Cache-Keys als Konstanten
export const CACHE_KEYS = {
  ALL_URLS: 'urls:all',
  URL_BY_ID: (id: string) => `urls:${id}`,
  CRAWLS_BY_URL: (urlId: string) => `crawls:url:${urlId}`,
  LAST_CRAWL: (urlId: string) => `crawls:last:${urlId}`,
  CHANGES_BY_URL: (urlId: string) => `changes:url:${urlId}`,
  ALL_CHANGES: 'changes:all'
} as const
