import { defineConfig } from 'astro/config';
import nimbus, { defineConfig as defineNimbusConfig } from '@cloudflare/nimbus-docs';
import react from '@astrojs/react';
import tailwind from '@tailwindcss/vite';

// Stay portable across private previews. Never embed the staging hostname.
const site = process.env.SITE_ORIGIN || 'http://localhost:4321';
if (process.env.SITE_ORIGIN && (new URL(site).origin !== site || !site.startsWith('https://'))) {
  throw new Error('SITE_ORIGIN must be an HTTPS origin without a trailing slash.');
}
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    nimbus(defineNimbusConfig({
      site, title: 'Dan Finn', locale: 'en', search: false,
      description: 'Documentation engineering, technical writing and developer tools.',
    })),
  ],
  vite: { plugins: [tailwind()] },
});
