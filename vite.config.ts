/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  test: {
    // The browser checks in e2e/ run under Playwright instead.
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
    globals: true,
    // Starting a jsdom worker per file all at once (nine or more here) can fail with
    // "failed to find the current suite", so start a few at a time.
    maxWorkers: 4,
  },
});
