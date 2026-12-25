// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import { rehypeExternalLinks } from './src/plugins/rehype-external-links';
import rehypeRaw from 'rehype-raw';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.missionmike.dev',
  integrations: [mdx(), react()],
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeRaw, rehypeExternalLinks],
      smartypants: true,
    }),
  },
});
