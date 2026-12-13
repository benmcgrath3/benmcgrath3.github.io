// One typed collection drives the home grid, each project page and every related-work list.
import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'


const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const projects = defineCollection({
  // Only */index.md and */index.mdx are projects. The folder name is the URL.
  loader: glob({
    pattern: '*/index.{md,mdx}',
    base: './src/content/projects',
    generateId: ({ entry }) => {
      const slug = entry.split('/')[0] ?? ''
      if (!slugPattern.test(slug)) throw new Error(`Project folder "${slug}" must be lower case words joined by hyphens.`)
      return slug
    },
  }),
  schema: ({ image }) => {
    const picture = () => z.object({ file: image(), alt: z.string() }).strict()
    return z.object({
      title: z.string().min(1),
      order: z.number().int().positive(),
      tags: z.array(z.string().min(1)).min(1),
      summary: z.string().min(20),
      hero: picture(),
      hover: picture(),
      focus: z.string().regex(/^\d+(\.\d+)?% \d+(\.\d+)?%$/, 'Use two percentages, for example 50% 50%'),
      gallery: z.array(z.array(picture()).min(1).max(2)).min(1),
    }).strict()
  },
})

export const collections = { projects }
