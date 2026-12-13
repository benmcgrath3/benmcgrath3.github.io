// Home cards and related links, derived from the one sorted project collection.
import type { ImageMetadata } from 'astro'
import { sortedProjects } from './projects'

export interface Card {
  slug: string
  title: string
  order: number
  focus: string
  hero: { file: ImageMetadata; alt: string }
  hover: { file: ImageMetadata; alt: string }
}

export async function homeCards(): Promise<Card[]> {
  return (await sortedProjects()).map(p => ({
    slug: p.id, title: p.data.title, order: p.data.order, focus: p.data.focus, hero: p.data.hero, hover: p.data.hover,
  }))
}
