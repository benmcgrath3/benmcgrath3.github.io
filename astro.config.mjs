// Static Astro site for benmcgrath.co. No hosting adapter, no client framework.
import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'

export default defineConfig({
  site: 'https://benmcgrath.co',
  base: '/',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' }, // /honeywell is written as honeywell.html, giving extensionless URLs
  integrations: [mdx()],
  server: { host: '127.0.0.1' },
  devToolbar: { enabled: false },
  vite: { build: { sourcemap: false } },
})
