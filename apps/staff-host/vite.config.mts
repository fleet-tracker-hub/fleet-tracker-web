import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';
import { nxReadySignal } from '@nx/vite/plugins/nx-ready-signal.plugin';

const PORT = 5200;

export default defineConfig({
  server: {
    // Inside Docker, localhost is the web container itself; compose sets this to the be-api service.
    proxy: { '/v1': process.env.API_PROXY_TARGET ?? 'http://localhost:18080' },
    port: PORT,
    strictPort: true,
    host: '127.0.0.1',
  },
  preview: { port: PORT, strictPort: true },
  build: { target: 'chrome89' },
  optimizeDeps: {
    include: ['@mantine/core', '@mantine/hooks', '@mantine/notifications'],
  },
  plugins: [
    federation({
      name: 'staff_host',
      dts: false,
      // No build-time `remotes:` block - the consumer registers them at
      // runtime in src/mf.ts at module load time.
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
        '@mantine/core': { singleton: true },
        '@mantine/hooks': { singleton: true },
        '@mantine/notifications': { singleton: true },
        '@tanstack/react-query': { singleton: true },
      },
    }),
    react(),
    nxReadySignal(),
  ],
});
