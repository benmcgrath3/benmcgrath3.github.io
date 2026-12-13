import { getCollection, type CollectionEntry } from 'astro:content'

export type Project = CollectionEntry<'projects'>

/** All projects in home order. Rejects duplicate order numbers so lists stay predictable. */
export async function sortedProjects(): Promise<Project[]> {
  const all = await getCollection('projects')
  const seen = new Map<number, string>()
  for (const p of all) {
    const clash = seen.get(p.data.order)
    if (clash) throw new Error(`Projects "${clash}" and "${p.id}" both use order ${p.data.order}. Give each a different number.`)
    seen.set(p.data.order, p.id)
  }
  return all.sort((a, b) => a.data.order - b.data.order)
}
