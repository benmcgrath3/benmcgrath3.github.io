# benmcgrath.co

Ben McGrath's portfolio as a plain static site, built with Astro. The finished site is ordinary HTML, CSS, images and video in `dist/`. Any free static host can serve it.

Nothing here publishes anything. Publishing is a separate step that needs Ben's approval.

## 1. Set up a Mac (once)

1. Install Node 24 from [nodejs.org](https://nodejs.org/en/download). The exact version is in `.nvmrc`.
2. Keep this folder in `~/Sites`, outside iCloud Drive.
3. In Terminal:

```sh
cd ~/Sites/Ben-Portfolio/portfolio
npm ci                              # installs the exact tools listed in package-lock.json
npx playwright install chromium     # the browser used by the tests
```

## 2. Everyday commands

Run these in the `portfolio` folder.

| Command | What it does |
| --- | --- |
| `npm run dev` | Live preview while you edit: [http://127.0.0.1:4321](http://127.0.0.1:4321). Press Ctrl+C to stop. |
| `npm run check` | Checks every project file for mistakes (missing image, duplicate order and so on). |
| `npm run build` | Makes the finished site in `dist/`. |
| `npm run preview` | Serves the finished site: [http://127.0.0.1:4321](http://127.0.0.1:4321). |
| `npm test` | Checks pages, links, keyboard use, reduced motion, phone widths, the 404 and the sitemap. Run `npm run build` first. |
| `npm run test:visual` | Takes screenshots of home, Auld and Honeywell at 390, 810 and 1440 px and compares them. |
| `npm run rehearse` | Adds a dummy eleventh project in a throwaway copy, checks the lists, then deletes it. |
| `npm run release:check` | Says whether the site is ready to publish. It fails until the email alias is set. |

## 3. Edit a project (example: Auld Family Wines)

Each project is one folder in `src/content/projects/`. The folder name is the web address, so `auld-family-wines` becomes `benmcgrath.co/auld-family-wines`. Never rename a published folder.

`src/content/projects/auld-family-wines/index.md` starts with settings, then the story:

```md
---
title: Auld Family Wines          # name on the card and page
order: 10                         # position on the home page (10, 20, 30…)
tags: [Print, Branding]
summary: A refresh of the Auld Family Wines identity…   # search and sharing description
hero:                             # card, banner and footer thumbnail
  file: ./03-auld-black-projecting-sign-against-the-sky.jpg
  alt: Auld black projecting sign against the sky
hover:                            # image revealed when you hover the card
  file: ./02-auld-wine-glass-and-bottle-on-a-tree-stump.jpg
  alt: Auld wine, glass and bottle on a tree stump
focus: 50% 50%                    # crop point for the card and banner (left% top%)
gallery:                          # rows below the story
- - file: ./02-auld-wine-glass-and-bottle-on-a-tree-stump.jpg   # one image = full width
    alt: Auld wine, glass and bottle on a tree stump
- - file: ./24-embroidered-auld-cap.jpg                          # two images = a pair
    alt: Embroidered Auld cap
  - file: ./25-auld-east-hill-block-bottle-in-low-light.jpg
    alt: Auld East Hill Block bottle in low light
---

I partnered with Sam and Jock…

## A heading

![Auld circular and horizontal wordmarks](./22-auld-circular-and-horizontal-wordmarks.png)
```

- **Change the home order:** change `order`. Every list (home grid and footers) follows.
- **Add a gallery row:** put the image in the folder, then add a `- - file:` line with its `alt`.
- **Add a film:** rename `index.md` to `index.mdx` and add `<Film youtube="VIDEO-ID" title="…" />`, or put an MP4 and a matching .jpg poster in `public/films/` and use `<Film local="/films/name.mp4" title="…" loop />`. See `docs/components.md`.
- **Change the name, intro or LinkedIn:** edit `src/data/site.ts`.

After any edit, run `npm run check` and `npm run build`, then look at it with `npm run preview`.

## 4. Change the design

Every design value lives in `src/styles/theme.css`: type, colours, spacing, grid, motion and the two breakpoints (810 and 1200 px). For example, changing `--display-face` changes every heading on every page. You never need to touch a project file to restyle the site.

## 5. Start a new project privately

```sh
npm run new:project -- acme-rebrand      # makes ~/Sites/Ben-Private/drafts/acme-rebrand with grey placeholder images
npm run preview:draft -- acme-rebrand    # private preview at http://127.0.0.1:4330/acme-rebrand, Ctrl+C to stop
```

Drafts live outside the site, in `~/Sites/Ben-Private/drafts/`, and never go into the build. The preview runs from a temporary copy that is deleted when you stop it, and it never loads YouTube.

**To publish a draft:** make web-sized copies of the images (2240 px wide is plenty), copy the folder into `src/content/projects/`, set its `order`, then check, build and preview. Copy only the images the page uses. Never copy originals or working files.

## 6. Undo an edit

Before the site is in Git: keep a copy of the file before you change it, or use Time Machine.

Once it is a Git repository:

```sh
git status                       # see what changed
git restore src/content/projects/auld-family-wines/index.md   # throw away an unsaved edit
git revert <commit>              # undo a saved change, keeping history
```

Run `npm run hooks:install` once after the repository is created. The hooks stop private files, drafts, huge files and test content being committed, and they block any push unless Ben has approved it.

## 7. When a test fails

1. Read the first red line. It names the page and the check.
2. Run just that test again, for example `npx playwright test -g "no sideways scrolling at 390"`.
3. Open the report with `npx playwright show-report .local-review/report`. It has screenshots of the failure.
4. **Screenshots:** new captures go to `.local-review/snapshots-pending/`. Once Ben approves them, copy them to `.local-review/snapshots-approved/` and compare against them with `SNAPSHOT_SET=approved npm run test:visual`. Never update screenshots just to make a test pass. On a new Mac, run `npm run test:visual -- --update-snapshots`, check the images by eye and move them to the approved folder.

## Where things live

| Path | What it is |
| --- | --- |
| `src/content/projects/<name>/` | One project: `index.md` or `index.mdx`, plus its images |
| `src/data/site.ts` | Name, role, intro, LinkedIn, the public email and the withdrawal wording |
| `src/styles/theme.css` | All design values |
| `src/components/`, `src/layouts/` | Building blocks. See `docs/components.md` |
| `src/pages/` | Home, contact, project pages, withdrawal notice, 404, sitemap, robots |
| `public/films/` | MP4 clips and their posters |
| `templates/project.md` | Starting point for a new project |
| `scripts/` | Draft tools, rehearsal, release check and Git safety hooks |
