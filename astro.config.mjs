// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.varnasolar.com',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'never' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: { build: { assetsInlineLimit: 0 } },
});
