import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
      exclude: [
        'node_modules/',
        'tests/',
        '**/*.d.ts',
        '**/*.config.{ts,js}',
        'client/',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@server': path.resolve(__dirname, './server'),
      '@client': path.resolve(__dirname, './client'),
      '@agents': path.resolve(__dirname, './agents'),
      '@engines': path.resolve(__dirname, './engines'),
      '@connectors': path.resolve(__dirname, './connectors'),
      '@lib': path.resolve(__dirname, './lib'),
      '@database': path.resolve(__dirname, './database'),
    },
  },
});
