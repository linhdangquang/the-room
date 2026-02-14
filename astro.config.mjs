// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
    optimizeDeps: {
      include: ['react', 'react-dom'],
    },
    ssr: {
      noExternal: [
        '@copilotkit/react-core',
        '@copilotkit/react-ui',
        '@copilotkitnext/react',
        'rehype-katex',
        'streamdown',
        'katex',
      ],
    },
  },
});
