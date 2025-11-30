#!/bin/bash
# Quick-Start Script für Website-Change-Monitor Docker

set -e

echo "🐳 Website-Change-Monitor - Docker Quick Start"
echo "=============================================="
echo ""

# Prüfen ob Docker läuft
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker ist nicht gestartet!"
    echo "   Bitte starte Docker Desktop und versuche es erneut."
    exit 1
fi

# Prüfen ob .env existiert
if [ ! -f .env ]; then
    echo "⚠️  Keine .env Datei gefunden!"
    echo ""
    echo "Erstelle .env von .env.example..."
    cp .env.example .env
    echo ""
    echo "✏️  Bitte trage deinen OpenAI API Key in .env ein:"
    echo "   OPENAI_API_KEY=sk-proj-your-actual-key-here"
    echo ""
    read -p "API Key eingegeben? Drücke Enter zum Fortfahren..."
fi

# Prüfen ob data/ Verzeichnis existiert
if [ ! -d data ]; then
    echo "📁 Erstelle data/ Verzeichnis..."
    mkdir -p data
    echo '[]' > data/urls.json
    echo '[]' > data/crawls.json
    echo '[]' > data/changes.json
fi

echo ""
echo "🔨 Baue Docker Image..."
docker compose build

echo ""
echo "🚀 Starte Container..."
docker compose up -d

echo ""
echo "⏳ Warte auf Anwendungsstart (ca. 10 Sekunden)..."
sleep 10

# Health Check
echo ""
echo "🏥 Prüfe Container Health..."
if docker compose ps | grep -q "healthy"; then
    echo "✅ Container ist healthy!"
else
    echo "⚠️  Container startet noch... Prüfe die Logs mit:"
    echo "   docker compose logs -f"
fi

echo ""
echo "=============================================="
echo "✨ Website-Change-Monitor läuft!"
echo "=============================================="
echo ""
echo "🌐 Öffne in deinem Browser:"
echo "   http://localhost:3000"
echo ""
echo "📊 Logs anzeigen:"
echo "   docker compose logs -f"
echo ""
echo "🛑 Container stoppen:"
echo "   docker compose down"
echo ""
