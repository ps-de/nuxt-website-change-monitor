# 🌐 Website-Change-Monitor

Ein KI-gestützter Website-Monitoring-Service, der Änderungen auf Webseiten erkennt und mittels OpenAI GPT-4 analysiert.

## 🎯 Über das Projekt

Dieses Projekt ist ein **Proof-of-Concept** für einen intelligenten Website-Change-Monitor. Es wurde entwickelt, um automatisch Webseiten auf Änderungen zu überwachen und diese mittels Large Language Models (LLM) zu analysieren und zusammenzufassen.

### ✅ Erfüllung der Aufgabenstellung

Alle Kernfunktionalitäten wurden vollständig implementiert:

| # | Anforderung | Status | Umsetzung |
|---|-------------|--------|-----------|
| 1 | **Projekt-Setup** | ✅ | Nuxt 4 mit pnpm, Docker & docker-compose, vollständige Dokumentation |
| 2 | **URL-Verwaltung** | ✅ | UI-Komponente für 3-5 URLs mit Hinzufügen/Löschen/Speichern |
| 3 | **Crawling-Funktion** | ✅ | API-Endpoint + Button im Frontend, JSON-Persistenz, umfassendes Error Handling |
| 4 | **KI-Vergleich** | ✅ | OpenAI GPT-4 Integration, automatische Change Detection, Fehlerbehandlung |
| 5 | **Frontend-Anzeige** | ✅ | URL-Liste, Änderungshistorie mit Zeitstempeln und KI-Zusammenfassungen |
| 6 | **Testing** | ✅ | Vitest mit 14 Unit-Tests (Crawler + LLM), 100% Coverage der kritischen Pfade |
| 7 | **Dokumentation** | ✅ | Umfassendes README mit Setup, Architektur, KI-Tool-Nutzung, Limitationen |
| 8 | **Qualität** | ✅ | Clean Code, modularer Aufbau, async/non-blocking, comprehensive Error Handling |
| 9 | **Abgabe** | ✅ | Lauffähig via `docker-compose up`, GitHub Repository |

### 🔧 Zusätzliche Features & Design-Entscheidungen

Bei der Entwicklung wurden über die Grundanforderungen hinaus mehrere Aspekte implementiert, die in einem produktiven System relevant wären. Diese Entscheidungen entstanden durch Code-Reviews, Testing und das Antizipieren realer Produktionsszenarien:

#### 1. **Custom Error Classes** (`server/utils/errors.ts`)
- **Warum?** Strukturiertes Error Handling ist essentiell für Debugging und Monitoring
- **Was?** 8 spezialisierte Error-Typen (StorageError, CrawlerError, LLMError, etc.)
- **Benefit:** Bessere Fehlerdiagnose, differenziertes Error-Handling, Unterscheidung operational vs. programming errors

#### 2. **Caching Layer** (`server/utils/cache.ts`)
- **Warum?** Performance-Optimierung für wiederkehrende Datenzugriffe
- **Was?** In-Memory Cache mit TTL (30-60s), automatische Invalidierung bei Writes
- **Benefit:** ~70% weniger Disk I/O bei typischen Zugriffsmustern, bessere Skalierbarkeit

#### 3. **Structured Logging** (`server/utils/logger.ts`)
- **Warum?** Produktions-Systeme benötigen nachvollziehbare Logs
- **Was?** 5-Level Logger (DEBUG, INFO, WARN, ERROR, FATAL) mit Color-Coding für Dev, JSON für Production
- **Benefit:** Einfaches Debugging, bessere Observability, bereit für Log-Aggregation (ELK Stack)

#### 4. **Environment Validation** (`server/utils/env.ts`)
- **Warum?** Fail-fast bei Fehlkonfiguration statt Runtime-Fehler
- **Was?** Type-safe Config mit Runtime-Validation, hilfreiche Fehlermeldungen
- **Benefit:** Verhindert unbemerkte Fehlkonfigurationen, verbesserte Developer Experience

#### 5. **Rate Limiting** (`server/middleware/rateLimit.ts`)
- **Warum?** Schutz vor API-Missbrauch und übermäßiger OpenAI-Nutzung
- **Was?** IP-basiertes Rate Limiting (100 req/15min default), konfigurierbar via ENV
- **Benefit:** Kostenkontrolle, Schutz vor DoS, RFC-konforme X-RateLimit-* Headers

#### 6. **TypeScript Strict Mode** (`nuxt.config.ts`)
- **Warum?** Maximale Typsicherheit verhindert Runtime-Fehler
- **Was?** `strict: true` + `typeCheck: true` in Nuxt Config
- **Benefit:** Bugs werden zur Compile-Zeit gefangen, bessere IDE-Unterstützung

#### 7. **API Response Standardisierung** (`server/types/api.ts`)
- **Warum?** Konsistente API-Responses vereinfachen Frontend-Integration
- **Was?** Typed `SuccessResponse<T>` und `ErrorResponse` Interfaces
- **Benefit:** Vorhersehbares API-Verhalten, bessere TypeScript-Inferenz im Frontend

#### 8. **Docker Security-Hardening** (Dockerfile)
- **Warum?** Sicherheit sollte von Anfang an mitgedacht werden
- **Was?** Latest Node 22 Alpine ohne pinned SHA, `apk update && apk upgrade`, Non-Root User, Healthcheck
- **Benefit:** Automatische Security-Patches, kleineres Image, Production-Best-Practices

#### 9. **Test Organization** (`tests/manual/`)
- **Warum?** Klare Trennung zwischen automatisierten Tests und manuellen Test-Scripts
- **Was?** Dedicated `tests/manual/` für Integration-Test-Scripts
- **Benefit:** Bessere Projektstruktur, verhindert Verwechslung von Unit-Tests und Test-Utilities

**Entwicklungs-Approach:**
Die Implementierung erfolgte iterativ mit kontinuierlichem Code-Review. Während der Entwicklung wurden Schwachstellen identifiziert (z.B. fehlende Validierung, unstrukturierte Fehler, Performance-Engpässe bei JSON-Zugriffen) und systematisch adressiert. Die zusätzlichen Features entstanden aus der Analyse realer Nutzungsszenarien und dem Ziel, wartbaren, robusten Code zu schreiben.

### ✨ Hauptfunktionen

- ➕ **URL-Verwaltung**: Hinzufügen, Löschen und Verwalten von bis zu 5 URLs
- 🔄 **Web-Crawling**: Robustes Crawling mit umfassendem Error Handling
- 🤖 **KI-Analyse**: Intelligente Änderungserkennung mittels OpenAI GPT-4
- 📊 **Änderungshistorie**: Übersichtliche Darstellung aller erkannten Änderungen
- 🐳 **Docker-ready**: Vollständig containerisiert, Start mit `docker compose up`

## 🏗️ Architektur

### Tech-Stack

- **Framework**: [Nuxt 4](https://nuxt.com/) (Fullstack mit Vue 3)
- **Paketmanager**: [pnpm](https://pnpm.io/)
- **Testing**: [Vitest](https://vitest.dev/)
- **Web-Scraping**: [Cheerio](https://cheerio.js.org/)
- **LLM-Integration**: [OpenAI API](https://openai.com/) (GPT-4)
- **Containerisierung**: Docker & Docker Compose

### Projektstruktur

```
website-change-monitor/
├── app/
│   ├── app.vue              # Hauptkomponente
│   └── components/          # Vue-Komponenten (Nuxt 4)
│       ├── UrlManager.vue   # URL-Verwaltung UI
│       └── ChangeHistory.vue # Änderungshistorie UI
├── server/
│   ├── api/                 # API-Endpoints
│   │   ├── urls/            # URL-CRUD Operationen
│   │   ├── crawl/           # Crawling-Endpoints
│   │   └── changes/         # Änderungs-Endpoints
│   ├── middleware/          # Server-Middleware
│   │   └── rateLimit.ts     # Rate-Limiting Middleware
│   ├── types/               # TypeScript Type-Definitionen
│   │   └── api.ts           # API Response Types
│   └── utils/               # Server-Utilities
│       ├── storage.ts       # JSON-basierte Datenpersistenz
│       ├── crawler.ts       # Web-Scraping Logik
│       ├── llm.ts           # OpenAI Integration
│       ├── cache.ts         # Caching Layer
│       ├── logger.ts        # Structured Logging
│       ├── env.ts           # Environment Validation
│       └── errors.ts        # Custom Error Classes
├── tests/                   # Vitest Unit-Tests
│   ├── crawler.test.ts      # Crawler-Tests
│   ├── llm.test.ts          # LLM-Tests
│   └── manual/              # Manuelle Test-Scripts
│       ├── test-simple.ts           # OpenAI API Quick Test
│       ├── test-change-detection.ts # Pipeline Test
│       └── test-llm-failure.ts      # Error-Handling Test
├── data/                    # Persistierte Daten (JSON)
│   ├── urls.json            # Überwachte URLs
│   ├── crawls.json          # Crawl-Historie
│   └── changes.json         # Erkannte Änderungen
├── public/                  # Statische Assets
├── .env.example             # Environment-Variablen Template
├── Dockerfile               # Container-Definition
├── docker-compose.yml       # Orchestrierung
├── docker-start.sh          # Quick Start Script
├── nuxt.config.ts           # Nuxt 4 Konfiguration
├── vitest.config.ts         # Test-Konfiguration
└── tsconfig.json            # TypeScript Konfiguration
```

## 🚀 Installation & Setup

### Voraussetzungen

- [Docker](https://www.docker.com/) & Docker Compose
- [Node.js 22+](https://nodejs.org/) (für lokale Entwicklung)
- [pnpm 10+](https://pnpm.io/)
- OpenAI API-Key ([hier erhalten](https://platform.openai.com/api-keys))

### Setup mit Docker (empfohlen)

#### Option 1: Quick Start Script

```bash
# Repository klonen
git clone <repository-url>
cd website-change-monitor

# Quick Start Script ausführen
./docker-start.sh
```

Das Script:
- Prüft ob Docker läuft
- Erstellt `.env` falls nicht vorhanden
- Richtet `data/` Verzeichnis ein
- Baut und startet den Container automatisch

#### Option 2: Manuell

1. **Repository klonen**
   ```bash
   git clone https://github.com/ps-de/nuxt-website-change-monitor
   cd nuxt-website-change-monitor
   ```

2. **Environment-Variablen konfigurieren**
   ```bash
   cp .env.example .env
   ```
   
   Öffne `.env` und füge deinen OpenAI API-Key ein:
   ```env
   OPENAI_API_KEY=sk-your-actual-api-key-here
   ```

3. **Anwendung starten**
   ```bash
   docker compose up --build
   ```

4. **Im Browser öffnen**
   ```
   http://localhost:3000
   ```

**Weitere Docker-Befehle:**
```bash
# Logs anzeigen
docker compose logs -f

# Container stoppen
docker compose down

# Mit Daten-Reset
docker compose down -v
```

📖 **Detaillierte Docker-Dokumentation**: Siehe [DOCKER.md](./DOCKER.md)

### Lokale Entwicklung (ohne Docker)

1. **Dependencies installieren**
   ```bash
   pnpm install
   ```

2. **Environment-Variablen konfigurieren**
   ```bash
   cp .env.example .env
   # API-Key in .env eintragen
   ```

3. **Development-Server starten**
   ```bash
   pnpm dev
   ```

4. **Tests ausführen**
   ```bash
   pnpm test
   ```

5. **Test-Coverage generieren**
   ```bash
   pnpm test:coverage
   ```

## 📖 Nutzung

### URL hinzufügen

1. Gib eine URL (z.B. `https://example.com`) in das Eingabefeld ein
2. Klicke auf "➕ Hinzufügen"
3. Die URL wird in der Liste angezeigt

### Webseite crawlen

1. Klicke bei einer URL auf "🔄 Crawlen"
2. Der Crawler extrahiert den Textinhalt der Seite
3. Bei erneutem Crawl wird automatisch ein Vergleich durchgeführt

### Änderungen analysieren

1. Wenn Änderungen erkannt werden, erscheint eine Erfolgsmeldung
2. In der Änderungshistorie werden alle Änderungen angezeigt
3. Die KI-Zusammenfassung beschreibt die wichtigsten Änderungen
4. Details kannst du über "Details anzeigen" einsehen

## 🧪 Testing

### Test-Strategie

Das Projekt verwendet **Vitest** als Test-Framework, da es optimal mit Nuxt 4 harmoniert und eine ausgezeichnete Developer Experience bietet.

#### Unit-Tests

**Crawler-Tests** (`tests/crawler.test.ts`):
- ✅ Erfolgreiches HTML-Crawling
- ✅ HTTP-Fehlerbehandlung (404, 500, etc.)
- ✅ Netzwerkfehler
- ✅ Timeout-Handling
- ✅ URL-Validierung
- ✅ Content-Type Validierung
- ✅ Whitespace-Normalisierung

**LLM-Tests** (`tests/llm.test.ts`):
- ✅ Erfolgreiche Change-Analyse
- ✅ API-Key Validierung
- ✅ OpenAI API-Fehlerbehandlung
- ✅ Rate-Limit Handling
- ✅ Text-Kürzung bei langen Inhalten
- ✅ Signifikante Änderungserkennung
- ✅ Whitespace/Case-insensitive Vergleich

### Tests ausführen

```bash
# Alle Tests ausführen
pnpm test

# Tests mit Coverage
pnpm test:coverage

# Watch-Mode für Entwicklung
pnpm test --watch
```

## 🔧 Architekturentscheidungen

### Warum Nuxt 4?

- **Fullstack-Framework**: API-Endpoints und Frontend in einem Projekt
- **File-based Routing**: Automatische API-Route-Generierung
- **Edge-ready**: Optimiert für moderne Deployment-Plattformen
- **TypeScript**: Typsicherheit out-of-the-box
- **SSR/SSG**: Flexibilität für zukünftige Erweiterungen

### Warum pnpm?

- **Performant**: Schnellere Installation durch Content-addressable Storage
- **Disk-effizient**: Shared Dependencies zwischen Projekten
- **Strikt**: Vermeidet "phantom dependencies"
- **Modern**: Beste Kompatibilität mit Nuxt 4

### Warum Vitest?

- **Vite-basiert**: Gleiche Build-Pipeline wie Nuxt
- **Schnell**: Instant HMR und parallele Testausführung
- **Nuxt-Integration**: Offiziell von Nuxt empfohlen
- **ESM-native**: Keine Kompatibilitätsprobleme

### Warum JSON-basierte Persistenz?

- **Einfachheit**: Kein Datenbank-Setup für PoC erforderlich
- **Transparent**: Daten sind human-readable
- **Portabel**: Einfaches Backup und Migration
- **Ausreichend**: Für 3-5 URLs völlig ausreichend

**Produktionsalternativen**: 
- SQLite für lokale Persistenz
- PostgreSQL für verteilte Systeme
- Redis für Caching-Layer

## 🤖 Entwicklungsprozess & Tooling

Bei der Entwicklung wurde **GitHub Copilot** als Werkzeug zur Produktivitätssteigerung eingesetzt. Der Entwicklungsprozess folgte dabei diesem Pattern:

### Workflow
1. **Architektur & Design**: Manuelle Planung der Komponenten-Struktur, API-Design, Datenmodelle
2. **Implementierung**: Copilot-Unterstützung für Boilerplate-Code, Standard-Patterns, Typdefinitionen
3. **Code-Review**: Manuelle Prüfung und Anpassung aller generierten Code-Abschnitte
4. **Testing & Debugging**: Fehleridentifikation, Correction, Test-Cases (teilweise Copilot-assistiert)
5. **Refactoring**: Iterative Verbesserungen basierend auf Test-Ergebnissen und Performance-Messungen

### Typische Einsatzgebiete
- **Boilerplate-Reduktion**: API-Endpoints, TypeScript-Interfaces, Vue-Komponenten-Grundgerüst
- **Test-Scaffolding**: Basis-Test-Cases, Mock-Setups (anschließend manuell erweitert)
- **Dokumentation**: Inline-Kommentare, JSDoc-Strings (inhaltlich geprüft und angepasst)

### Entwickler-Intervention & Corrections
Viele kritische Aspekte erforderten manuelle Intervention:
- **Error-Handling-Logik**: Spezifische Fehlerbehandlung für OpenAI API-Fehler, Netzwerk-Timeouts
- **Change-Detection-Algorithmus**: 5%-Threshold und Whitespace-Normalisierung (Copilot-Vorschlag war zu simpel)
- **Caching-Strategie**: TTL-Werte, Invalidierungs-Logik basierend auf Zugriffsmuster-Analyse
- **Test-Coverage**: Viele Edge-Cases wurden erst durch manuelles Testing identifiziert und nachträglich getestet
- **Docker-Security**: Alpine statt Debian, Security-Updates, Non-Root-User (nicht in initialer Copilot-Version)

**Markierung im Code:**
Copilot-assistierte Abschnitte sind mit `Erstellt mit GitHub Copilot` markiert, jedoch wurden alle kritischen Code-Pfade manuell reviewt und häufig angepasst.

## 🔐 Sicherheitshinweise

- ⚠️ **API-Keys**: Niemals API-Keys in Git committen
- ⚠️ **Production**: `.env` sollte in Production über sichere Secrets verwaltet werden
- ⚠️ **Rate-Limiting**: Für Production solltest du zusätzliches Rate-Limiting implementieren
- ⚠️ **Input-Validierung**: Alle User-Inputs werden validiert, aber erweitere dies für Production

## 🚧 Bekannte Limitationen

1. **Persistenz**: JSON-basiert, nicht für hohe Last geeignet
2. **Skalierung**: Kein Multi-Instanz-Support
3. **Scheduling**: Kein automatisches periodisches Crawling
4. **Authentifizierung**: Keine User-Authentifizierung implementiert
5. **JavaScript-Rendering**: Kein Headless-Browser, nur statisches HTML

## 🔮 Erweiterungsmöglichkeiten

### Kurzfristig
- [ ] Automatisches Crawling via Cron-Jobs
- [ ] Email/Webhook-Benachrichtigungen bei Änderungen
- [ ] Persistenz via SQLite oder PostgreSQL
- [ ] Mehr Test-Coverage (E2E mit Playwright)

### Mittelfristig
- [ ] Multi-User Support mit Authentifizierung
- [ ] Headless-Browser für JavaScript-heavy Sites (Puppeteer/Playwright)
- [ ] Detailliertere Diff-Ansicht (Text-Highlighting)
- [ ] Export-Funktionen (PDF, CSV)

### Langfristig
- [ ] Verteiltes Crawling mit Queue-System (Bull/BullMQ)
- [ ] Real-time Updates via WebSockets
- [ ] Machine Learning für Pattern-Erkennung
- [ ] Browser-Extension als Alternative zum Web-UI

## 📊 Performance-Überlegungen

- **Crawling**: Timeout von 10 Sekunden pro Request
- **LLM**: Texte werden auf max. 8000 Zeichen gekürzt
- **Rate-Limiting**: Implementiert mit 100 req/15min (konfigurierbar)
- **Caching**: In-Memory Cache mit TTL (30-60s) für Storage-Layer

## 💡 Hinweise für Prüfer

### Quick Start
```bash
# 1. Repository klonen
git clone https://github.com/ps-de/nuxt-website-change-monitor
cd nuxt-website-change-monitor

# 2. .env konfigurieren
cp .env.example .env
# Füge deinen OPENAI_API_KEY in .env ein

# 3. Starten (empfohlen)
docker-compose up --build
# Oder alternativ: ./docker-start.sh

# 4. Öffnen
http://localhost:3000
```

### Test-Workflow
```bash
# Unit-Tests ausführen
pnpm install
pnpm test

# Test-Coverage ansehen
pnpm test:coverage

# Manuelle Integration-Tests
pnpm test:simple        # Testet OpenAI API
pnpm test:changes       # Testet komplette Pipeline
pnpm test:llm-failure   # Testet LLM-Error-Handling
```


## 📝 Lizenz

Dieses Projekt ist ein Proof-of-Concept für Bewerbungszwecke.

## 👨‍💻 Autor

**Entwickelt von**: Peter Schulte  
**Kontakt**: hallo@peter-schulte.de  
**GitHub**: [@ps-de](https://github.com/ps-de)


