import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';
import { nxReadySignal } from '@nx/vite/plugins/nx-ready-signal.plugin';

// Port deliberately avoids 5000 (macOS AirTunes binds it on 0.0.0.0, leading
// to silent EADDRINUSE on 127.0.0.1). Override `--port` only if 5000+ is free.
const PORT = 5201;

export default defineConfig({
  server: {
    // Inside Docker, localhost is the web container itself; compose sets this to the be-api service.
    proxy: { '/v1': process.env.API_PROXY_TARGET ?? 'http://localhost:18080' },
    port: PORT,
    strictPort: true,
    origin: `http://localhost:${PORT}`,
    host: '127.0.0.1',
  },
  preview: { port: PORT, strictPort: true },
  build: { target: 'chrome89' },
  plugins: [
    federation({
      name: 'dispatch',
      dts: false,
      filename: 'remoteEntry.js',
      exposes: {
        './App': './src/App.tsx',
        './Dispatch': './src/Dispatch.tsx',
      },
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
