import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [
    react(),
    // PWA: website bisa di-install ke layar utama HP dan tetap terbuka saat sinyal putus.
    VitePWA({
      registerType: 'autoUpdate', // versi baru langsung dipakai setelah deploy
      includeAssets: ['logo-just-friends.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Just Friends — Jus Buah Asli',
        short_name: 'Just Friends',
        description: 'Pre-order dan bulk order jus buah 100% asli Just Friends.',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#25803f',
        theme_color: '#25803f',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // Simpan tampilan (HTML/JS/CSS/ikon/foto produk) agar cepat dibuka ulang.
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // Router memakai hash (#/menu), jadi semua navigasi cukup diarahkan ke index.html.
        navigateFallback: '/index.html',
        // Data API (harga, pesanan, admin) TIDAK pernah di-cache supaya selalu terbaru.
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          { urlPattern: ({ url }) => url.pathname.startsWith('/api/'), handler: 'NetworkOnly' },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } }
          }
        ]
      }
    })
  ],
  resolve: {
    // Import absolut: '@/store' -> src/store
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  server: {
    port: 5173,
    open: false,
    // Frontend development requests /api are proxied to Express, avoiding local CORS mismatch.
    proxy: { '/api': { target: process.env.API_PROXY_TARGET || 'http://localhost:5000', changeOrigin: true } }
  },
  build: {
    rollupOptions: {
      output: {
        // Pisahkan library pihak ketiga agar cache browser lebih awet.
        manualChunks: { react: ['react', 'react-dom'], icons: ['lucide-react'] }
      }
    }
  }
});
