import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'private-curriculum-files',
      configResolved(config) {
        config.server.fs.deny.push('**/*.private.json', '**/*.learner.json');
      },
    },
  ],
});
