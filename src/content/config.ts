import { defineCollection, z } from 'astro:content';

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    image: z.string(),
    tags: z.array(z.string()),
    liveUrl: z.string().optional(),
    githubUrl: z.string().optional(),
    year: z.number(),
    featured: z.boolean().default(false),
    order: z.number(),
    color: z.string().default('#22C55E'),
  }),
});

const experience = defineCollection({
  type: 'content',
  schema: z.object({
    company: z.string(),
    role: z.string(),
    startDate: z.string(),
    endDate: z.string(),
    location: z.string().optional(),
    order: z.number(),
  }),
});

export const collections = { projects, experience };
