import { defineConfig } from 'vite';

// Relative paths, so the built wallet works from any folder on any host.
export default defineConfig({
  base: './',
  server: {
    // Same path as serve.mjs. Development only: this forwards every method.
    proxy: { '/rpc': { target: 'http://127.0.0.1:9944', rewrite: () => '/' } },
  },
});
