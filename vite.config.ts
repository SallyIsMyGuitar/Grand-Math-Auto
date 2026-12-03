import { defineConfig } from 'vitest/config';

// Relativer Basispfad: funktioniert lokal, im Preview und unter dem
// GitHub-Pages-Projektpfad (/Grand-Math-Auto/) ohne feste Pfadangabe.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
