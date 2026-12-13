# Portfolio components

Each component lives in `src/components/` (the page shell in `src/layouts/`). Design values come from `src/styles/theme.css`. Treat portfolio copy as plain content unless a named, typed block is needed. Pages: `src/pages/index.astro` (home), `[slug].astro` (projects), `contact.astro`, `happyco.astro` (withdrawal notice, noindex), `404.astro`, `sitemap.xml.ts`, `robots.txt.ts`.

| Component | File and inputs | Real example | Responsive and accessible behaviour |
| --- | --- | --- | --- |
| SiteLayout | `layouts/SiteLayout.astro`: title, description, path, socialImage; slots `header`, `related` | Every page | `lang="en-AU"`, skip link, one `main`, canonical URL, one h1 per page |
| ProjectCard | `ProjectCard.astro`: card (slug, title, hero, hover, focus), eager | Home grid, Auld | Whole card is one link. Hover or keyboard focus lifts it 2 px and fades the hero to reveal the alternate. One tap opens the project. Reduced motion removes the fade and lift. |
| ProjectHero | `ProjectHero.astro`: title, tags, hero, focus | Auld, Honeywell | Title and tags side by side from 1200 px, stacked below. Banner 600 px, 450 px below 1200 px, cropped at `focus`. |
| Story | Markdown body of `index.md` / `index.mdx` | Honeywell | 860 px reading column. `##` headings use Bitter Light. Links are bold black. Images keep their full proportions. |
| Picture | Plain Markdown image | Auld wordmarks | Astro makes responsive WebP copies with width and height, so nothing jumps while loading. |
| Gallery | `Gallery.astro`: rows of one or two `{ file, alt }` | Auld cap and bottle pair | One image fills a row. A pair sits side by side from 1200 px (vertically centred) and stacks left first below. Heights are never forced. |
| Film | `Film.astro`: title, `local` or `youtube`, optional `loop`, `ratio` | Honeywell (both kinds) | Local loop: muted, plays only on screen, one named pause button, never autoplays with reduced motion, native controls without JavaScript. YouTube: a normal link to the film that becomes the player only when pressed, plus a visible "Watch on YouTube" link. |
| RelatedWork | `RelatedWork.astro`: cards, current | Footer of each project | Other projects in home order, minus this one, 30 px thumbnails. Two columns from 810 px, a list on phones. |
| Footer | `Footer.astro` | Every page | Name (home link), role and LinkedIn without a second h1. |

## Project example

Copy `templates/project.md` into `src/content/projects/<folder-name>/index.md`. The folder name becomes the address. Put images beside it. In the story use normal Markdown for a picture:

```md
![The circular and horizontal versions of the wordmark.](./logo-options.png)
```

For a film, rename `index.md` to `index.mdx`, then use one of these. Exactly one source is required. Local films go in `public/films/` with a `.jpg` poster of the same name.

```mdx
<Film local="/films/honeywell.mp4" title="Sine Lobbies product loop" loop />
<Film youtube="4ELh67eOaIA" title="101 Collins St case study" />
<Film local="/films/unico-zelo-wines.mp4" title="Pixel Piquette can animation" loop ratio="4 / 5" />
```

## How to extend the system

Before adding a custom component, check whether a gallery row or normal Markdown supports the layout. For a genuinely different interaction, add a small typed component, pass it to MDX in `src/pages/[slug].astro` (`components={{ Film, NewBlock }}`) and call it only on the relevant page. Document its props, no-script fallback, keyboard behaviour, mobile layout and a test here. Keep styles scoped to the new block and use existing theme values. Before and after, statistics and carousels are examples for future projects. The launch build needs none of them.
