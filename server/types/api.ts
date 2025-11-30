/**
 * API Response Types für Website-Change-Monitor
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Standardisierte Response-Interfaces für alle API-Endpunkte
 */

/**
 * Basis-Erfolgs-Response
 */
export interface SuccessResponse<T = any> {
  success: true
  data: T
  timestamp?: string
}

/**
 * Basis-Fehler-Response
 */
export interface ErrorResponse {
  success: false
  error: {
    message: string
    code?: string
    statusCode: number
    details?: Record<string, any>
  }
  timestamp?: string
}

/**
 * Union Type für alle Responses
 */
export type ApiResponse<T = any> = SuccessResponse<T> | ErrorResponse

/**
 * URL-spezifische Responses
 */
export interface UrlData {
  id: string
  url: string
  addedAt: string
  lastCrawled?: string
}

export type GetUrlsResponse = ApiResponse<UrlData[]>
export type CreateUrlResponse = ApiResponse<UrlData>
export type DeleteUrlResponse = ApiResponse<{ deleted: boolean }>

/**
 * Crawl-spezifische Responses
 */
export interface CrawlData {
  id: string
  urlId: string
  crawledAt: string
  success: boolean
  error?: string
  changeDetected?: boolean
}

export type CrawlResponse = ApiResponse<CrawlData>

/**
 * Change-spezifische Responses
 */
export interface ChangeData {
  id: string
  urlId: string
  detectedAt: string
  aiSummary: string
  oldContent?: string
  newContent?: string
}

export type GetChangesResponse = ApiResponse<ChangeData[]>

/**
 * Helper: Erstellt Success-Response
 */
export function createSuccessResponse<T>(data: T): SuccessResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString()
  }
}

/**
 * Helper: Erstellt Error-Response
 */
export function createErrorResponse(
  message: string,
  statusCode: number = 500,
  code?: string,
  details?: Record<string, any>
): ErrorResponse {
  return {
    success: false,
    error: {
      message,
      code,
      statusCode,
      details
    },
    timestamp: new Date().toISOString()
  }
}
