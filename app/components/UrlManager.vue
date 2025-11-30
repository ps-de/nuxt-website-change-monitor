<!--
 * URL-Manager Komponente
 * Erstellt mit Hilfe von GitHub Copilot
 * 
 * Verwaltet URLs: Hinzufügen, Löschen, Crawlen
-->

<template>
  <div class="url-manager">
    <h2>▸ URL-Verwaltung</h2>

    <!-- URL hinzufügen -->
    <div class="add-url-form">
      <input
        v-model="newUrl"
        type="url"
        placeholder="https://example.com"
        class="url-input"
        @keyup.enter="handleAddUrl"
      />
      <button @click="handleAddUrl" :disabled="isAdding" class="btn btn-primary">
        {{ isAdding ? "⌛" : "＋" }} Hinzufügen
      </button>
    </div>

    <!-- Fehleranzeige -->
    <div v-if="error" class="error">⚡ {{ error }}</div>

    <!-- Crawl-Status -->
    <div v-if="crawlStatus" class="status-message" :class="crawlStatus.type">
      <div class="status-icon">{{ crawlStatus.icon }}</div>
      <div class="status-text">{{ crawlStatus.message }}</div>
    </div>

    <!-- URL-Liste -->
    <div v-if="urls.length === 0" class="empty-state">
      Noch keine URLs vorhanden. Fügen Sie eine URL hinzu, um zu beginnen.
    </div>

    <div v-else class="url-list">
      <div v-for="url in urls" :key="url.id" class="url-item">
        <div class="url-info">
          <div class="url-text">{{ url.url }}</div>
          <div class="url-meta">
            Hinzugefügt: {{ formatDate(url.addedAt) }}
            <span v-if="url.lastCrawled">
              | Letzter Crawl: {{ formatDate(url.lastCrawled) }}
            </span>
          </div>
        </div>

        <div class="url-actions">
          <button
            @click="handleCrawl(url.id)"
            :disabled="crawlingUrls.has(url.id)"
            class="btn btn-secondary"
          >
            {{ crawlingUrls.has(url.id) ? "⌛" : "↻" }} Crawlen
          </button>
          <button
            @click="handleDelete(url.id)"
            :disabled="deletingUrls.has(url.id)"
            class="btn btn-delete"
            title="URL löschen"
          >
            {{ deletingUrls.has(url.id) ? "⌛" : "✕" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface MonitoredUrl {
  id: string;
  url: string;
  addedAt: string;
  lastCrawled?: string;
}

interface CrawlStatus {
  type: "info" | "success" | "warning";
  icon: string;
  message: string;
}

const emit = defineEmits<{
  (e: "changeDetected"): void;
}>();

const newUrl = ref("");
const urls = ref<MonitoredUrl[]>([]);
const error = ref("");
const crawlStatus = ref<CrawlStatus | null>(null);
const isAdding = ref(false);
const crawlingUrls = ref(new Set<string>());
const deletingUrls = ref(new Set<string>());

// URLs beim Mount laden
onMounted(async () => {
  await loadUrls();
});

async function loadUrls() {
  try {
    const response = await $fetch<{ success: boolean; data: MonitoredUrl[] }>(
      "/api/urls"
    );
    if (response.success) {
      urls.value = response.data;
    }
  } catch (err) {
    error.value = "Fehler beim Laden der URLs";
  }
}

async function handleAddUrl() {
  if (!newUrl.value.trim()) {
    error.value = "Bitte eine URL eingeben";
    return;
  }

  error.value = "";
  isAdding.value = true;

  try {
    const response = await $fetch<{ success: boolean; data: MonitoredUrl }>("/api/urls", {
      method: "POST",
      body: { url: newUrl.value },
    });

    if (response.success) {
      urls.value.push(response.data);
      newUrl.value = "";
    }
  } catch (err: any) {
    error.value = err.data?.message || "Fehler beim Hinzufügen der URL";
  } finally {
    isAdding.value = false;
  }
}

async function handleDelete(id: string) {
  deletingUrls.value.add(id);

  try {
    const response = await $fetch<{ success: boolean }>(`/api/urls/${id}`, {
      method: "DELETE",
    });

    if (response.success) {
      urls.value = urls.value.filter((u) => u.id !== id);
    }
  } catch (err: any) {
    error.value = err.data?.message || "Fehler beim Löschen der URL";
  } finally {
    deletingUrls.value.delete(id);
  }
}

async function handleCrawl(id: string) {
  error.value = "";
  crawlStatus.value = null;
  crawlingUrls.value.add(id);

  try {
    // Schritt 1: Crawling starten
    crawlStatus.value = {
      type: "info",
      icon: "🔄",
      message: "Crawle Website...",
    };

    const response = await $fetch<{ success: boolean; data: any; error?: string }>(
      `/api/crawl/${id}`,
      {
        method: "POST",
      }
    );

    if (response.success) {
      // Schritt 2: Prüfung auf Änderungen
      if (response.data.hasChanges) {
        crawlStatus.value = {
          type: "info",
          icon: "🤖",
          message: "Änderungen erkannt! Erstelle KI-Zusammenfassung...",
        };

        // Kurze Verzögerung für besseres UX
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Schritt 3: Erfolgsmeldung
        crawlStatus.value = {
          type: "success",
          icon: "✅",
          message: "Änderungen erkannt und analysiert! Siehe Historie unten.",
        };

        // Event an Parent senden um ChangeHistory zu aktualisieren
        emit("changeDetected");
      } else {
        crawlStatus.value = {
          type: "info",
          icon: "ℹ️",
          message: "Erfolgreich gecrawlt. Keine signifikanten Änderungen erkannt.",
        };
      }

      // URLs neu laden um lastCrawled zu aktualisieren
      await loadUrls();

      // Status-Nachricht nach 7 Sekunden ausblenden
      setTimeout(() => {
        crawlStatus.value = null;
      }, 7000);
    } else {
      error.value = response.error || "Fehler beim Crawlen";
    }
  } catch (err: any) {
    error.value = err.data?.message || "Fehler beim Crawlen der URL";
    crawlStatus.value = null;
  } finally {
    crawlingUrls.value.delete(id);
  }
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
</script>

<style scoped>
.url-manager {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

h2 {
  margin-top: 0;
  color: #333;
}

.add-url-form {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.url-input {
  flex: 1;
  padding: 0.75rem;
  border: 2px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.url-input:focus {
  outline: none;
  border-color: #f54a00;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #f54a00;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #d93f00;
}

.btn-secondary {
  background: #f54a00;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #d93f00;
}

.btn-delete {
  background: transparent;
  color: #999;
  padding: 0.75rem 1rem;
  border: 1px solid #ddd;
}

.btn-delete:hover:not(:disabled) {
  background: #ffebee;
  color: #c62828;
  border-color: #ffcdd2;
}

.error {
  background: #ffebee;
  color: #c62828;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
  border-left: 4px solid #c62828;
}

.status-message {
  padding: 1rem 1.5rem;
  border-radius: 4px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.status-message.info {
  background: #e3f2fd;
  color: #1565c0;
  border-left: 4px solid #1976d2;
}

.status-message.success {
  background: #e8f5e9;
  color: #2e7d32;
  border-left: 4px solid #388e3c;
}

.status-message.warning {
  background: #fff3e0;
  color: #e65100;
  border-left: 4px solid #f57c00;
}

.status-icon {
  font-size: 1.5rem;
  line-height: 1;
}

.status-text {
  flex: 1;
  font-weight: 500;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #999;
}

.url-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.url-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f5f5f5;
  border-radius: 4px;
  gap: 1rem;
}

.url-info {
  flex: 1;
  min-width: 0;
}

.url-text {
  font-weight: 500;
  color: #333;
  word-break: break-all;
}

.url-meta {
  font-size: 0.875rem;
  color: #666;
  margin-top: 0.25rem;
}

.url-actions {
  display: flex;
  gap: 0.5rem;
}

@media (max-width: 768px) {
  .url-item {
    flex-direction: column;
    align-items: stretch;
  }

  .url-actions {
    justify-content: stretch;
  }

  .url-actions button {
    flex: 1;
  }
}
</style>
