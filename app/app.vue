<!--
  Website-Change-Monitor
  Hauptseite - Erstellt mit Hilfe von GitHub Copilot
-->

<template>
  <div class="app">
    <header class="header">
      <div class="container">
        <h1><span class="globe-icon">🌐</span> Website-Change-Monitor</h1>
        <p class="subtitle">
          Überwache Webseiten auf Änderungen mit KI-gestützter Analyse
        </p>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <UrlManager @change-detected="handleChangeDetected" />
        <ChangeHistory ref="changeHistoryRef" />
      </div>
    </main>

    <footer class="footer">
      <div class="container">
        <p class="footer-content">
          © {{ new Date().getFullYear() }} Nuxt Website-Change-Monitor
          <span class="footer-meta">
            Persönliche Coding-Challenge von
            <span class="font-semibold">Peter Schulte</span>
            · Nur Demo-Zwecke
          </span>
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
const changeHistoryRef = ref<any>(null);

function handleChangeDetected() {
  // ChangeHistory-Komponente neu laden wenn eine Änderung erkannt wurde
  if (changeHistoryRef.value && typeof changeHistoryRef.value.loadData === "function") {
    changeHistoryRef.value.loadData();
  }
}
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue",
    Arial, sans-serif;
  background: #0f172b;
  min-height: 100vh;
  line-height: 1.6;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
  padding: 2rem 0;
}

.header h1 {
  color: #333;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.globe-icon {
  filter: grayscale(100%);
  font-size: 1.2em;
}

.subtitle {
  color: #666;
  font-size: 1.1rem;
}

.main {
  flex: 1;
  padding: 2rem 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.footer {
  background: rgba(0, 0, 0, 0.2);
  color: white;
  padding: 1.5rem 0;
  text-align: center;
}

.footer-content {
  opacity: 0.9;
  line-height: 1.8;
}

.footer-meta {
  display: inline-block;
  margin-left: 0.5rem;
}

.font-semibold {
  font-weight: 600;
}

@media (max-width: 768px) {
  .header {
    padding: 1.5rem 0;
  }

  .header h1 {
    font-size: 1.75rem;
  }

  .subtitle {
    font-size: 1rem;
  }

  .main {
    padding: 1rem 0;
  }

  .footer-content {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .footer-meta {
    margin-left: 0;
  }
}
</style>
