// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  
  typescript: {
    strict: true,
    typeCheck: false  // Deaktiviert in Dev, kann mit `nuxi typecheck` manuell geprüft werden
  },
  
  runtimeConfig: {
    // Private keys (nur server-side)
    openaiApiKey: process.env.OPENAI_API_KEY || '',
  }
})
