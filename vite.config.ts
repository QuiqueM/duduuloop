import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Gastos bendita gula',
        short_name: 'Gastos',
        description: 'Control de gastos de bendita gula',
        lang: 'es-MX',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FAF5EC',
        theme_color: '#FAF5EC',
        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png,jpg,svg}'],
        // La libreria del PDF (jsPDF y sus dependencias, ~780 KB) no se
        // precachea: se descarga la primera vez que se genera un reporte y
        // queda en cache (regla de abajo) para usarse sin conexion despues.
        // index.es-* es canvg, que jsPDF importa de forma dinamica.
        globIgnores: [
          '**/jspdf.*',
          '**/html2canvas-*',
          '**/purify.es-*',
          '**/index.es-*',
        ],
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              /\/assets\/(jspdf\.|html2canvas-|purify\.es-|index\.es-)/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'pdf-libs',
              expiration: { maxEntries: 10 },
            },
          },
        ],
        // Las llamadas a Supabase no se cachean aqui: de la lectura sin
        // conexion se encarga la cache en localStorage (useExpenses).
        navigateFallbackDenylist: [/^\/auth/],
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
