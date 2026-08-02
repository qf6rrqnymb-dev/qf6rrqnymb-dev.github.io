import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Repo is a GitHub *user* page (qf6rrqnymb-dev.github.io), served at the domain root —
// no subpath, so base must be '/' (a project-page repo would need '/<repo-name>/').
export default defineConfig({
  base: '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // T9: install-ability only in v1 — no runtime caching / offline strategy
      // (that's explicitly phase 2, PLAN.md §0.6).
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
      },
      manifest: {
        name: 'SubTracker',
        short_name: 'SubTracker',
        description: 'ติดตาม subscription และงบประมาณส่วนตัว',
        theme_color: '#3F6E64',
        background_color: '#F7F4ED',
        display: 'standalone',
        // User page, root scope — no subpath to worry about (PLAN.md §0.2).
        start_url: '/',
        scope: '/',
        lang: 'th',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: '/icons/icon-maskable-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
});
