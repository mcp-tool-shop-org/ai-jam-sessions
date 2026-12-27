// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://mcp-tool-shop-org.github.io',
  base: '/ai-jam-sessions',
  integrations: [
    starlight({
      title: 'AI Jam Sessions',
      description: 'AI Jam Sessions handbook',
      favicon: '/favicon.svg',
      head: [
        // Open Graph / social card. og-card.png is generated via Claude Design
        // (see Stage-D asset prompts); the tags are in place so a link preview
        // renders as soon as the image lands in site/public/.
        { tag: 'meta', attrs: { property: 'og:title', content: 'AI Jam Sessions' } },
        { tag: 'meta', attrs: { property: 'og:description', content: 'Three public-domain hymns sung on the beat by a synthetic voice, from an MCP server that teaches AI to play piano and guitar, and to sing. 109 songs, 6 engines, a browser cockpit and public tool-use datasets.' } },
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; media-src 'self' data: blob:; connect-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'self'" } },
        { tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://mcp-tool-shop-org.github.io/ai-jam-sessions/og-card.png' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
      ],
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/mcp-tool-shop-org/ai-jam-sessions' },
      ],
      sidebar: [
        { label: '← AI Jam Sessions Home', link: '/' },
        { label: 'Open Browser Cockpit', link: '/cockpit/' },
        { label: 'Handbook', items: [{ autogenerate: { directory: 'handbook' } }] },
      ],
      customCss: ['./src/styles/starlight-custom.css'],
      components: {
        Search: './src/components/Search.astro',
      },
      disable404Route: true,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
