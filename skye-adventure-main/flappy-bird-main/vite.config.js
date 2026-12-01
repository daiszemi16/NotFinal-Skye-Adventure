import { defineConfig } from 'vite';

export default defineConfig({
  // Relative-safe base: works on Vercel (root) and when previewing locally.
  base: '/',
  server: {
    host: 'localhost',
    port: 5173,
    // Keep the URL stable so the VS Code Simple Browser / launch config always matches.
    strictPort: true,
    open: false,
    watch: {
      // Don't let the Python sources / caches trigger needless reloads.
      ignored: ['**/__pycache__/**', '**/*.py', '**/.idea/**', '**/.vscode/**'],
    },
  },
  preview: {
    host: 'localhost',
    port: 4173,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2020',
    // Keep tiny sprites as real files (the game needs them as URLs, not data URIs).
    assetsInlineLimit: 0,
  },
});
