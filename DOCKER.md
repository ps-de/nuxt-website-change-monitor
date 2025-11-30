# Docker Setup für Website-Change-Monitor

## Voraussetzungen

- Docker installiert
- Docker Compose installiert
- OpenAI API Key

## Schritte zum Starten

### 1. Environment-Variablen konfigurieren

Erstelle eine `.env` Datei im Projektverzeichnis:

```bash
cp .env.example .env
```

Trage deinen OpenAI API Key ein:

```env
OPENAI_API_KEY=sk-proj-your-actual-key-here
```

### 2. Container bauen und starten

```bash
docker compose up --build
```

Beim ersten Start wird:
- Das Docker Image gebaut (~2-3 Minuten)
- Dependencies installiert
- Nuxt 4 Application gebaut
- Container gestartet

### 3. Anwendung aufrufen

Die Anwendung ist erreichbar unter:
```
http://localhost:3000
```

### 4. Logs anzeigen

```bash
# Logs in Echtzeit anzeigen
docker compose logs -f

# Logs der letzten 100 Zeilen
docker compose logs --tail=100
```

### 5. Container stoppen

```bash
# Graceful shutdown
docker compose down

# Mit Volumes löschen (ACHTUNG: Löscht alle gespeicherten Daten!)
docker compose down -v
```

## Persistente Daten

Die Daten werden im `./data` Verzeichnis gespeichert:
- `data/urls.json` - Überwachte URLs
- `data/crawls.json` - Crawl-Historie
- `data/changes.json` - Erkannte Änderungen

Diese Dateien bleiben auch nach Container-Neustarts erhalten.

## Troubleshooting

### Container startet nicht

```bash
# Logs prüfen
docker compose logs app

# Container Status prüfen
docker compose ps
```

### Port bereits belegt

Ändere den Port in `docker-compose.yml`:
```yaml
ports:
  - "8080:3000"  # Statt 3000:3000
```

### OpenAI API Key wird nicht erkannt

Prüfe folgendes:
1. `.env` Datei existiert im Projektverzeichnis
2. Keine Leerzeichen um den API Key
3. Container neu starten: `docker compose restart`

### Daten zurücksetzen

```bash
# Container stoppen
docker compose down

# Daten-Dateien leeren
echo '[]' > data/urls.json
echo '[]' > data/crawls.json
echo '[]' > data/changes.json

# Container neu starten
docker compose up
```

## Production Deployment

Für Production-Umgebungen empfehle ich:

1. **Environment-Variablen** über Secret Management statt `.env`
2. **Reverse Proxy** (nginx/Traefik) für HTTPS
3. **Monitoring** (z.B. Prometheus + Grafana)
4. **Backup** des `data/` Verzeichnisses
5. **Resource Limits** in docker-compose.yml:

```yaml
services:
  app:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

## Entwicklung mit Docker

Für Entwicklung mit Hot-Reload:

```bash
# Dev-Container mit Volume-Mounting
docker run -it --rm \
  -p 3000:3000 \
  -v $(pwd):/app \
  -v /app/node_modules \
  -e OPENAI_API_KEY=your-key \
  website-change-monitor \
  pnpm dev
```

Oder nutze direkt `pnpm dev` ohne Docker für bessere Performance.
