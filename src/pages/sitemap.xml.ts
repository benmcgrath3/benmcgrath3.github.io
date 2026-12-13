// Lists the indexable pages only: home, contact and each project. Not /happyco or the 404.
import type { APIRoute } from 'astro'
import { sortedProjects } from '../lib/projects'

export const GET: APIRoute = async ({ site }) => {
  const paths = ['/', '/contact', ...(await sortedProjects()).map(p => `/${p.id}`)]
  const urls = paths.map(p => `  <url><loc>${new URL(p, site).href.replace(/\/$/, p === '/' ? '/' : '')}</loc></url>`).join('\n')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } })
}
