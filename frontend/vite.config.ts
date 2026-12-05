import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // En développement, les appels /api sont relayés vers l'API Rust.
      '/api': {
        target: process.env.API_PROXY_TARGET ?? 'http://127.0.0.1:8088',
        changeOrigin: true,
      },
    },
  },
})
