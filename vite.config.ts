/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';

const BG = '#141110'; // keep in sync with --bg in src/app.css

export default defineConfig({
  // Relative base so the build works under the GitHub Pages sub-path (/<repo>/)
  // without hard-coding the repository name.
  base: './',
  plugins: [
    svelte(),
    VitePWA({
      // New service worker activates as soon as it is installed (see workbox below).
      // Registration is a plain injected script, NOT the virtual module: nothing forces a
      // page reload, so an update never interrupts a training session. The new version is
      // simply used on the next launch.
      registerType: 'autoUpdate',
      injectRegister: 'script',
      // workbox.globPatterns below is the single source of the precache list.
      includeManifestIcons: false,
      manifest: {
        name: 'fluide.training',
        short_name: 'FTrainer', // D-16: label under the home-screen icon (iOS truncates ~12 chars)
        description: "Carnet d'entraînement : bilan, programme, séance et progression. Fonctionne hors ligne.",
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: BG,
        theme_color: BG,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Offline first (MANDAT): the whole app shell is precached.
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,woff2}'],
        cleanupOutdatedCaches: true,
        // Set explicitly: the plugin only adds them for injectRegister 'auto'. Without them a
        // new version waits until every window is closed, i.e. until an iPhone user kills the
        // app by hand. Safe here: the app is a single JS bundle, already loaded when it runs.
        skipWaiting: true,
        clientsClaim: true,
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
  },
});
