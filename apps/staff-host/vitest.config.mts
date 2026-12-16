import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Separate from vite.config.mts on purpose: the federation plugin is not needed in tests.
export default defineConfig({
    plugins: [react()],
    test: {
        name: 'staff-host',
        watch: false,
        globals: true,
        environment: 'jsdom',
        include: ['src/**/*.{test,spec}.{ts,tsx}'],
    },
});
