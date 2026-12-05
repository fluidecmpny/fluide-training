/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// PWA plugin (vite-plugin-pwa) is wired in S03, with the deployment work.
export default defineConfig({
  // Relative base so the build works under the GitHub Pages sub-path.
  base: './',
  plugins: [svelte()],
  test: {
    include: ['src/**/*.test.ts'],
  },
});
