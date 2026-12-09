import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'pulse-hero.png',
        'apple-touch-icon.png'
      ],
      manifest: {
        name: 'PULSE Business Intelligence',
        short_name: 'PULSE',
        description: 'The intelligence behind business growth.',
        theme_color: '#06152e',
        background_color: '#06152e',
        display: 'standalone',
        orientation: 'any',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          }
        ]
      },
      workbox: {
        globPatterns: [
          '**/*.{js,css,html,ico,png,svg,webp,woff2}'
        ],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024
      }
    })
  ]
})