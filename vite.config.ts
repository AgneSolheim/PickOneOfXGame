import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

// Module scripts and `crossorigin` attributes are blocked on file://, so the
// built page loads a classic deferred script instead.
function fileProtocolHtml(): Plugin {
  return {
    name: 'file-protocol-html',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html) =>
        html
          .replace(/<script type="module" crossorigin /g, '<script defer ')
          .replace(/ crossorigin(?==|\s|>)(="[^"]*")?/g, ''),
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), fileProtocolHtml()],
  build: {
    outDir: 'build',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2017',
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: { format: 'iife', codeSplitting: false },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
