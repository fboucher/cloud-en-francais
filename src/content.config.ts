import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { statiqSlug } from './lib/slug';

// Front matter is kept exactly as it was with Statiq (title, Published, tags...)
// so the original Markdown files did not need to be rewritten.
const frontmatter = z.object({
  title: z.string(),
  Published: z.coerce.date(),
  tags: z.array(z.coerce.string()).default([]),
  description: z.string().optional(),
  Lead: z.string().optional(),
  Image: z.string().optional(),
  image: z.string().optional(),
  'featured-image': z.string().optional(),
  permalink: z.string().optional(),
  draft: z.boolean().default(false),
}).passthrough();

const posts = defineCollection({
  // The id reproduces the file name Statiq used, so every URL stays the same.
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/posts',
    // Only the file name counts (not the YYYY/MM/ folders), so URLs stay the same.
    generateId: ({ entry }) => statiqSlug(entry.split('/').pop()!.replace(/\.md$/, '')),
  }),
  schema: frontmatter,
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: frontmatter,
});

export const collections = { posts, pages };
