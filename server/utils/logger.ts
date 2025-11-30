/**
 * Strukturiertes Logging-System für Website-Change-Monitor
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Bietet verschiedene Log-Levels und strukturierte Log-Ausgabe
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4
}

export interface LogEntry {
  level: LogLevel
  message: string
  timestamp: string
  context?: Record<string, any>
  error?: {
    message: string
    stack?: string
    name?: string
  }
}

class Logger {
  private currentLevel: LogLevel = LogLevel.INFO
  private isDevelopment = process.env.NODE_ENV !== 'production'

  /**
   * Setzt das minimale Log-Level
   */
  setLevel(level: LogLevel): void {
    this.currentLevel = level
  }

  /**
   * Hauptmethode zum Loggen
   */
  private log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): void {
    if (level < this.currentLevel) {
      return
    }

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context
    }

    if (error) {
      entry.error = {
        message: error.message,
        stack: error.stack,
        name: error.name
      }
    }

    // In Development: Prettier Console Output
    if (this.isDevelopment) {
      this.prettyPrint(entry)
    } else {
      // In Production: JSON für Log-Aggregation
      console.log(JSON.stringify(entry))
    }
  }

  /**
   * Pretty-Print für Development
   */
  private prettyPrint(entry: LogEntry): void {
    const levelColors = {
      [LogLevel.DEBUG]: '\x1b[36m', // Cyan
      [LogLevel.INFO]: '\x1b[32m',  // Green
      [LogLevel.WARN]: '\x1b[33m',  // Yellow
      [LogLevel.ERROR]: '\x1b[31m', // Red
      [LogLevel.FATAL]: '\x1b[35m'  // Magenta
    }

    const levelNames = {
      [LogLevel.DEBUG]: 'DEBUG',
      [LogLevel.INFO]: 'INFO ',
      [LogLevel.WARN]: 'WARN ',
      [LogLevel.ERROR]: 'ERROR',
      [LogLevel.FATAL]: 'FATAL'
    }

    const color = levelColors[entry.level] || ''
    const reset = '\x1b[0m'
    const levelName = levelNames[entry.level] || 'UNKNOWN'

    console.log(`${color}[${levelName}]${reset} ${entry.timestamp} - ${entry.message}`)

    if (entry.context && Object.keys(entry.context).length > 0) {
      console.log('  Context:', entry.context)
    }

    if (entry.error) {
      console.log('  Error:', entry.error.message)
      if (entry.error.stack) {
        console.log(entry.error.stack)
      }
    }
  }

  /**
   * Public Log-Methoden
   */
  debug(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, context)
  }

  info(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, context)
  }

  warn(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, context)
  }

  error(message: string, error?: Error, context?: Record<string, any>): void {
    this.log(LogLevel.ERROR, message, context, error)
  }

  fatal(message: string, error?: Error, context?: Record<string, any>): void {
    this.log(LogLevel.FATAL, message, context, error)
  }

  /**
   * Spezielle Helper für häufige Use-Cases
   */
  api(method: string, path: string, statusCode: number, duration?: number): void {
    this.info('API Request', {
      method,
      path,
      statusCode,
      duration: duration ? `${duration}ms` : undefined
    })
  }

  crawl(url: string, success: boolean, duration?: number): void {
    const message = success ? 'Crawl successful' : 'Crawl failed'
    const level = success ? LogLevel.INFO : LogLevel.WARN
    this.log(level, message, {
      url,
      duration: duration ? `${duration}ms` : undefined
    })
  }

  llm(operation: string, success: boolean, tokens?: number): void {
    const message = `LLM ${operation} ${success ? 'successful' : 'failed'}`
    const level = success ? LogLevel.INFO : LogLevel.ERROR
    this.log(level, message, {
      operation,
      tokens
    })
  }
}

// Singleton-Instanz
export const logger = new Logger()

// Initialisiere Log-Level aus Environment
if (process.env.LOG_LEVEL) {
  const envLevel = process.env.LOG_LEVEL.toUpperCase()
  if (envLevel in LogLevel) {
    logger.setLevel(LogLevel[envLevel as keyof typeof LogLevel])
  }
}
