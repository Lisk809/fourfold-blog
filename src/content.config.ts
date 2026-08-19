import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    category: z.enum(['snippet', 'essay', 'tech', 'work']),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    /** 作品集专用：项目角色 / 技术栈 */
    role: z.string().optional(),
    stack: z.array(z.string()).default([]),
    /** 作品集封面底色（Apple 风格占位封面） */
    cover: z.string().optional(),
  }),
});

const books = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/books' }),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    status: z.enum(['reading', 'planned', 'done']),
    year: z.number(),
    rating: z.number().int().min(1).max(5).nullable().default(null),
    review: z.string().default(''),
    quote: z.string().optional(),
  }),
});

export const collections = { posts, books };
