/**
 * Storage Utility für Website-Change-Monitor
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Verwaltet die Persistierung von URLs und deren Crawl-Historie
 * in einer einfachen JSON-basierten Dateistruktur mit Caching
 */

import { promises as fs } from 'fs'
import { join } from 'path'
import { storageCache, CACHE_KEYS } from './cache'
import { StorageError } from './errors'

export interface MonitoredUrl {
  id: string
  url: string
  addedAt: string
  lastCrawled?: string
}

export interface CrawlResult {
  id: string
  urlId: string
  crawledAt: string
  content: string
  error?: string
}

export interface ChangeDetection {
  id: string
  urlId: string
  detectedAt: string
  oldContent: string
  newContent: string
  aiSummary: string
}

const DATA_DIR = join(process.cwd(), 'data')
const URLS_FILE = join(DATA_DIR, 'urls.json')
const CRAWLS_FILE = join(DATA_DIR, 'crawls.json')
const CHANGES_FILE = join(DATA_DIR, 'changes.json')

/**
 * Initialisiert das Datenverzeichnis und JSON-Dateien falls noch nicht vorhanden
 */
async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true })
  } catch (error) {
    // Verzeichnis existiert bereits
  }
}

/**
 * Liest eine JSON-Datei und gibt den Inhalt zurück
 */
async function readJsonFile<T>(filePath: string, defaultValue: T): Promise<T> {
  try {
    const data = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    return defaultValue
  }
}

/**
 * Schreibt Daten in eine JSON-Datei
 */
async function writeJsonFile<T>(filePath: string, data: T): Promise<void> {
  await ensureDataDir()
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
}

// URLs verwalten
export async function getAllUrls(): Promise<MonitoredUrl[]> {
  const cached = storageCache.get<MonitoredUrl[]>(CACHE_KEYS.ALL_URLS)
  if (cached) return cached

  const urls = await readJsonFile<MonitoredUrl[]>(URLS_FILE, [])
  storageCache.set(CACHE_KEYS.ALL_URLS, urls)
  return urls
}

export async function addUrl(url: string): Promise<MonitoredUrl> {
  const urls = await getAllUrls()
  const newUrl: MonitoredUrl = {
    id: crypto.randomUUID(),
    url,
    addedAt: new Date().toISOString()
  }
  urls.push(newUrl)
  await writeJsonFile(URLS_FILE, urls)
  storageCache.delete(CACHE_KEYS.ALL_URLS)
  return newUrl
}

export async function deleteUrl(id: string): Promise<boolean> {
  const urls = await getAllUrls()
  const filtered = urls.filter(u => u.id !== id)
  if (filtered.length === urls.length) return false
  await writeJsonFile(URLS_FILE, filtered)
  storageCache.delete(CACHE_KEYS.ALL_URLS)
  storageCache.invalidatePrefix(`crawls:url:${id}`)
  storageCache.invalidatePrefix(`changes:url:${id}`)
  return true
}

export async function updateUrlLastCrawled(id: string, timestamp: string): Promise<void> {
  const urls = await getAllUrls()
  const url = urls.find(u => u.id === id)
  if (url) {
    url.lastCrawled = timestamp
    await writeJsonFile(URLS_FILE, urls)
    storageCache.delete(CACHE_KEYS.ALL_URLS)
  }
}

// Crawl-Ergebnisse verwalten
export async function getAllCrawls(): Promise<CrawlResult[]> {
  return readJsonFile<CrawlResult[]>(CRAWLS_FILE, [])
}

export async function addCrawlResult(crawl: Omit<CrawlResult, 'id'>): Promise<CrawlResult> {
  const crawls = await getAllCrawls()
  const newCrawl: CrawlResult = {
    id: crypto.randomUUID(),
    ...crawl
  }
  crawls.push(newCrawl)
  await writeJsonFile(CRAWLS_FILE, crawls)
  storageCache.invalidatePrefix(`crawls:url:${crawl.urlId}`)
  storageCache.delete(CACHE_KEYS.LAST_CRAWL(crawl.urlId))
  return newCrawl
}

export async function getLastCrawlForUrl(urlId: string): Promise<CrawlResult | null> {
  const cached = storageCache.get<CrawlResult | null>(CACHE_KEYS.LAST_CRAWL(urlId))
  if (cached !== null) return cached

  const crawls = await getAllCrawls()
  const urlCrawls = crawls.filter(c => c.urlId === urlId).sort((a, b) => 
    new Date(b.crawledAt).getTime() - new Date(a.crawledAt).getTime()
  )
  const result = urlCrawls[0] || null
  storageCache.set(CACHE_KEYS.LAST_CRAWL(urlId), result, 30000) // 30 Sekunden TTL
  return result
}

// Änderungen verwalten
export async function getAllChanges(): Promise<ChangeDetection[]> {
  const cached = storageCache.get<ChangeDetection[]>(CACHE_KEYS.ALL_CHANGES)
  if (cached) return cached

  const changes = await readJsonFile<ChangeDetection[]>(CHANGES_FILE, [])
  storageCache.set(CACHE_KEYS.ALL_CHANGES, changes, 30000) // 30 Sekunden TTL
  return changes
}

export async function addChangeDetection(change: Omit<ChangeDetection, 'id'>): Promise<ChangeDetection> {
  const changes = await getAllChanges()
  const newChange: ChangeDetection = {
    id: crypto.randomUUID(),
    ...change
  }
  changes.push(newChange)
  await writeJsonFile(CHANGES_FILE, changes)
  storageCache.delete(CACHE_KEYS.ALL_CHANGES)
  storageCache.invalidatePrefix(`changes:url:${change.urlId}`)
  return newChange
}

export async function getChangesForUrl(urlId: string): Promise<ChangeDetection[]> {
  const cached = storageCache.get<ChangeDetection[]>(CACHE_KEYS.CHANGES_BY_URL(urlId))
  if (cached) return cached

  const changes = await getAllChanges()
  const result = changes.filter(c => c.urlId === urlId).sort((a, b) => 
    new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime()
  )
  storageCache.set(CACHE_KEYS.CHANGES_BY_URL(urlId), result, 30000)
  return result
}
