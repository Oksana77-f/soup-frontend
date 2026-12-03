import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths: the build works from any folder on any static server.
  base: './',
  build: {
    assetsInlineLimit: 0,
    // Keeps light-dark() as it is: the themes rely on it.
    cssTarget: ['chrome123', 'firefox120', 'safari17.5'],
  },
});
