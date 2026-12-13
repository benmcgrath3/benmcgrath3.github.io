// npm run new:project -- my-example
// Makes a private draft at ~/Sites/Ben-Private/drafts/my-example from templates/project.md, with grey placeholder images.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { siteRoot, draftsRoot, checkName, checkDraftsRoot, draftDir, fail } from './draft-lib.mjs'

const name = checkName(process.argv[2])
checkDraftsRoot()
const dir = draftDir(name)
if (existsSync(dir)) fail(`A draft called "${name}" already exists at ${dir}. Pick another name.`)
if (existsSync(join(siteRoot, 'src/content/projects', name))) fail(`A published project already uses "${name}".`)

mkdirSync(dir, { recursive: true, mode: 0o700 })
const title = name.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')
const template = readFileSync(join(siteRoot, 'templates/project.md'), 'utf8').replace(/^title: .*$/m, `title: ${title}`)
writeFileSync(join(dir, 'index.md'), template, { flag: 'wx', mode: 0o600 })
const grey = (w, h, shade) => sharp({ create: { width: w, height: h, channels: 3, background: { r: shade, g: shade, b: shade - 6 } } }).jpeg()
for (const [file, w, h, shade] of [['hero.jpg', 2400, 1600, 200], ['alternate.jpg', 2400, 1600, 170],
  ['detail-one.jpg', 1600, 2000, 185], ['detail-two.jpg', 1600, 1200, 155], ['process.jpg', 2000, 1200, 215]]) {
  await grey(w, h, shade).toFile(join(dir, file))
}
console.log(`Draft created: ${dir}
1. Replace the grey images with your own (keep the same names, or change them in index.md).
2. Edit index.md: title, order, tags, summary, descriptions and the story.
3. Preview it: npm run preview:draft -- ${name}
Drafts stay in ${draftsRoot} and are never part of the site until you promote one.`)
