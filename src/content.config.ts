import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.string(),
    summary: z.string().optional(),
    tags: z.array(z.string()).optional(),
    updated: z.string().optional(),
    featuredImage: z.string().optional(),
    draft: z.boolean().optional(),
    featured: z.boolean().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    date: z.string(),
    summary: z.string().optional(),
    tags: z.array(z.string()).optional(),
    updated: z.string().optional(),
    featuredImage: z.string().optional(),
    draft: z.boolean().optional(),
    featured: z.boolean().optional(),
    gitHubUrl: z.string().optional(),
    liveUrl: z.string().optional(),
    order: z.number().optional(),
  }),
});

export const collections = {
  posts,
  projects,
};
