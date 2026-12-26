import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  // Served from the root of micheal-lanham.com. '/' keeps index.html, the
  // favicon/OG paths and the root-absolute asset paths in src consistent.
  base: '/',
  plugins: [react()],
  define: {
    // Fixed when the site is built, so the prerendered footer and the hydrated
    // page agree even after a visitor's clock reaches a new year.
    __BUILD_YEAR__: JSON.stringify(String(new Date().getFullYear())),
    // Likewise fixed at build time: course lessons count as released once this
    // timestamp passes 16:00 UTC on their release day, so the prerendered HTML
    // and hydration agree. deploy.yml rebuilds daily just after that hour.
    // BUILD_TIME previews the site as a later day would build it.
    __BUILD_TIME__: JSON.stringify(process.env.BUILD_TIME ?? new Date().toISOString()),
  },
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Keep the renderer and geometry out of the initial React bundle.
        // Three's WebGL module imports its uniform core utilities.
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return id.includes('/three.core.') ? 'three-core' : 'three'
          if (id.includes('node_modules')) return 'vendor'
        },
      },
    },
  },
})
