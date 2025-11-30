<!--
 * Change History Komponente
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Zeigt alle erkannten Änderungen mit Details und AI-Zusammenfassung an
-->

<template>
  <div class="change-history">
    <h2>≡ Änderungshistorie</h2>

    <div v-if="loading" class="loading">⏳ Lade Änderungen...</div>

    <div v-else-if="changes.length === 0" class="empty-state">
      Noch keine Änderungen erkannt. Crawlen Sie eine URL mehrmals, um Änderungen zu
      erkennen.
    </div>

    <div v-else class="changes-list">
      <div v-for="change in changes" :key="change.id" class="change-item">
        <div class="change-header">
          <div class="change-url">
            <strong>URL:</strong> {{ getUrlById(change.urlId) }}
          </div>
          <div class="change-date">
            {{ formatDate(change.detectedAt) }}
          </div>
        </div>

        <div class="change-summary">
          <div class="summary-label">🤖 KI-Zusammenfassung:</div>
          <div class="summary-text">{{ change.aiSummary }}</div>
        </div>

        <details class="change-details">
          <summary>Details anzeigen</summary>

          <div class="content-comparison">
            <div class="content-block old-content">
              <div class="content-label">📄 Alter Inhalt (Auszug):</div>
              <pre>{{ truncateContent(change.oldContent) }}</pre>
            </div>

            <div class="content-block new-content">
              <div class="content-label">📄 Neuer Inhalt (Auszug):</div>
              <pre>{{ truncateContent(change.newContent) }}</pre>
            </div>
          </div>
        </details>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface ChangeDetection {
  id: string;
  urlId: string;
  detectedAt: string;
  oldContent: string;
  newContent: string;
  aiSummary: string;
}

interface MonitoredUrl {
  id: string;
  url: string;
  addedAt: string;
  lastCrawled?: string;
}

const changes = ref<ChangeDetection[]>([]);
const urls = ref<MonitoredUrl[]>([]);
const loading = ref(true);

onMounted(async () => {
  await loadData();
});

async function loadData() {
  loading.value = true;
  try {
    // URLs und Changes parallel laden
    const [changesResponse, urlsResponse] = await Promise.all([
      $fetch<{ success: boolean; data: ChangeDetection[] }>("/api/changes"),
      $fetch<{ success: boolean; data: MonitoredUrl[] }>("/api/urls"),
    ]);

    if (changesResponse.success) {
      changes.value = changesResponse.data;
    }
    if (urlsResponse.success) {
      urls.value = urlsResponse.data;
    }
  } catch (err) {
    console.error("Fehler beim Laden der Daten:", err);
  } finally {
    loading.value = false;
  }
}

// Exponiere loadData für Parent-Komponente
defineExpose({
  loadData,
});

function getUrlById(id: string): string {
  const url = urls.value.find((u) => u.id === id);
  return url ? url.url : "Unbekannte URL";
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function truncateContent(content: string, maxLength: number = 500): string {
  if (content.length <= maxLength) {
    return content;
  }
  return (
    content.substring(0, maxLength) + "...\n\n[gekürzt - vollständiger Inhalt zu lang]"
  );
}
</script>

<style scoped>
.change-history {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

h2 {
  margin-top: 0;
  color: #333;
}

.loading {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #999;
}

.changes-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.change-item {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 1.5rem;
  background: #fafafa;
}

.change-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 1rem;
  gap: 1rem;
}

.change-url {
  flex: 1;
  word-break: break-all;
  color: #333;
}

.change-date {
  color: #666;
  font-size: 0.875rem;
  white-space: nowrap;
}

.change-summary {
  background: #e3f2fd;
  padding: 1rem;
  border-radius: 4px;
  border-left: 4px solid #2196f3;
  margin-bottom: 1rem;
}

.summary-label {
  font-weight: 600;
  color: #1976d2;
  margin-bottom: 0.5rem;
}

.summary-text {
  color: #333;
  line-height: 1.6;
  white-space: pre-wrap;
}

.change-details {
  margin-top: 1rem;
}

.change-details summary {
  cursor: pointer;
  color: #2196f3;
  font-weight: 500;
  padding: 0.5rem 0;
}

.change-details summary:hover {
  color: #0b7dda;
}

.content-comparison {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-top: 1rem;
}

.content-block {
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.content-label {
  background: #f5f5f5;
  padding: 0.5rem 1rem;
  font-weight: 500;
  border-bottom: 1px solid #ddd;
}

.old-content .content-label {
  background: #ffebee;
  color: #c62828;
  border-bottom-color: #ef9a9a;
}

.new-content .content-label {
  background: #e8f5e9;
  color: #2e7d32;
  border-bottom-color: #a5d6a7;
}

.content-block pre {
  padding: 1rem;
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: "Courier New", monospace;
  font-size: 0.875rem;
  line-height: 1.4;
  max-height: 400px;
  overflow-y: auto;
  background: white;
}

@media (max-width: 768px) {
  .content-comparison {
    grid-template-columns: 1fr;
  }

  .change-header {
    flex-direction: column;
  }

  .change-date {
    align-self: flex-start;
  }
}
</style>
