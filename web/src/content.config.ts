import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsCollection } from '@cloudflare/nimbus-docs/content';

export const collections = {
  docs: defineCollection(docsCollection({
    schemaFields: {
      kicker: z.string(),
      topic: z.string().optional(),
      headline: z.string().optional(),
      weight: z.number().optional(),
    },
  })),
};
