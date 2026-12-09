import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'

// "npm run build" → PWA instalable con service worker (uso offline).
// "npm run build:single" → un solo index.html autocontenido (vista previa compartible).
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.1.0') },
  plugins: [
    react(),
    tailwindcss(),
    mode === 'single'
      ? viteSingleFile()
      : VitePWA({
          registerType: 'prompt',
          includeAssets: ['icon.svg'],
          manifest: {
            name: 'CAPTAIN PRO MARITIME',
            short_name: 'Captain Pro',
            description: 'Your Bridge. Your Command.',
            theme_color: '#0b1f3a',
            background_color: '#0b1f3a',
            display: 'standalone',
            start_url: './',
            icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
          },
          workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'], navigateFallback: 'index.html' },
        }),
  ],
  build: mode === 'single' ? { outDir: 'dist-single' } : {},
}))
