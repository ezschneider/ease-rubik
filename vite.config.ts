/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Docker on Windows does not propagate file-system events through bind mounts,
// so the dev container enables polling (set via docker-compose.yml).
const usePolling = process.env.CHOKIDAR_USEPOLLING === 'true';

export default defineConfig({
  // GitHub Pages serves the project under /ease-rubik/; set VITE_BASE at build time.
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    watch: { usePolling },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
