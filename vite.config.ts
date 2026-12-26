import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({mode})=>({
  base: './',
  server: {host: '0.0.0.0', allowedHosts: ['terminal.local']},
  plugins: [react(), {
    name: 'isolated-admin-tests',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        // Only the synthetic browser tests render a console locally. It is never packaged on TEST.
        return mode === 'admin-fixture'
          ? html.replace('/test-support/admin-redirect.js', '/src/admin/main.tsx')
          : html;
      },
    },
  }],
  build: {manifest: true, rollupOptions: {input: {app: 'index.html', admin: 'admin.html'}}},
}));
