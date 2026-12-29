import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    cloudflare({ viteEnvironment: { name: 'worker' } }),
  ],
  environments: {
    worker: {
      build: {
        sourcemap: true,
      },
    },
    client: {
      build: {
        chunkSizeWarningLimit: 900,
        rolldownOptions: {
          output: {
            manualChunks(id) {
              if (id.includes('node_modules/three') || id.includes('@react-three')) {
                return 'vendor-three';
              }
              if (id.includes('node_modules/gsap') || id.includes('node_modules/motion')) {
                return 'vendor-motion';
              }
              if (
                id.includes('node_modules/react') ||
                id.includes('node_modules/react-dom') ||
                id.includes('node_modules/react-router')
              ) {
                return 'vendor-react';
              }
              return undefined;
            },
          },
        },
      },
    },
  },
});
