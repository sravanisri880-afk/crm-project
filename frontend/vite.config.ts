/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export default defineConfig({
  plugins: [react()],
  envDir: projectRoot,
  server: {
    // Bind IPv4 + IPv6 so http://localhost:5173 works when the OS resolves
    // localhost to 127.0.0.1 (email clients / browsers often do this).
    host: true,
    port: 5173,
    strictPort: true,
    // Align HMR WebSocket with 127.0.0.1 (backend/CORS use this host). Without this,
    // Windows may refuse ws://localhost:5173 while the page is served over 127.0.0.1.
    hmr: {
      host: '127.0.0.1',
      port: 5173,
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    pool: 'threads',
    fileParallelism: false,
  },
});
