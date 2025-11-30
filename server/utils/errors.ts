/**
 * Custom Error Classes für Website-Change-Monitor
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Spezifische Error-Types für bessere Fehlerbehandlung und Logging
 */

/**
 * Base Error für alle Custom Errors
 */
export class AppError extends Error {
  public readonly statusCode: number
  public readonly isOperational: boolean

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = isOperational
    this.name = this.constructor.name
    Error.captureStackTrace(this, this.constructor)
  }
}

/**
 * Storage-bezogene Fehler
 */
export class StorageError extends AppError {
  constructor(message: string, statusCode: number = 500) {
    super(message, statusCode)
  }
}

/**
 * Crawler-bezogene Fehler
 */
export class CrawlerError extends AppError {
  public readonly url: string

  constructor(message: string, url: string, statusCode: number = 500) {
    super(message, statusCode)
    this.url = url
  }
}

/**
 * LLM/OpenAI-bezogene Fehler
 */
export class LLMError extends AppError {
  public readonly provider: string

  constructor(message: string, provider: string = 'OpenAI', statusCode: number = 500) {
    super(message, statusCode)
    this.provider = provider
  }
}

/**
 * Validierungs-Fehler
 */
export class ValidationError extends AppError {
  public readonly field?: string

  constructor(message: string, field?: string) {
    super(message, 400)
    this.field = field
  }
}

/**
 * Resource nicht gefunden
 */
export class NotFoundError extends AppError {
  public readonly resource: string
  public readonly identifier?: string

  constructor(resource: string, identifier?: string) {
    const message = identifier 
      ? `${resource} mit ID '${identifier}' nicht gefunden`
      : `${resource} nicht gefunden`
    super(message, 404)
    this.resource = resource
    this.identifier = identifier
  }
}

/**
 * Rate Limiting Fehler
 */
export class RateLimitError extends AppError {
  public readonly retryAfter?: number

  constructor(message: string = 'Zu viele Anfragen. Bitte später erneut versuchen.', retryAfter?: number) {
    super(message, 429)
    this.retryAfter = retryAfter
  }
}

/**
 * Configuration Fehler
 */
export class ConfigurationError extends AppError {
  public readonly configKey: string

  constructor(message: string, configKey: string) {
    super(message, 500, false) // nicht operational, da Config-Problem
    this.configKey = configKey
  }
}

/**
 * Helper-Funktion: Prüft ob Error ein bekannter AppError ist
 */
export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError
}

/**
 * Helper-Funktion: Konvertiert unbekannte Errors zu AppError
 */
export function toAppError(error: unknown): AppError {
  if (isAppError(error)) {
    return error
  }

  if (error instanceof Error) {
    return new AppError(error.message, 500, false)
  }

  return new AppError('Ein unbekannter Fehler ist aufgetreten', 500, false)
}
