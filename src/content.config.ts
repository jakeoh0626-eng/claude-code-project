import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { series, seriesEn } from '../site.config.mjs';

const ids = (list: { id: string }[]) => list.map((s) => s.id) as [string, ...string[]];

const make = (base: string, list: { id: string }[]) =>
  defineCollection({
    loader: glob({ pattern: '**/*.md', base }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      category: z.enum(ids(list)),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      draft: z.boolean().default(true),
      tags: z.array(z.string()).default([]),
      summary: z.array(z.string()).default([]),
      sources: z.array(z.object({ title: z.string(), url: z.string().url() })).default([]),
      checked: z.string().optional(),
    }),
  });

export const collections = {
  posts: make('./src/content/posts', series),
  postsEn: make('./src/content/posts-en', seriesEn),
};
