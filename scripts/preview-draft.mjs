// npm run preview:draft -- my-example
// Builds a throwaway copy of the site plus one draft in a temporary folder, serves it on 127.0.0.1,
// and deletes the copy when you press Ctrl+C. The real site folder is never changed.
import { cpSync, existsSync, lstatSync, mkdtempSync, rmSync, symlinkSync, readdirSync } from 'node:fs'
import { spawn, spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { siteRoot, checkName, checkDraftsRoot, draftDir, fail } from './draft-lib.mjs'

const name = checkName(process.argv[2])
checkDraftsRoot()
const draft = draftDir(name)
if (!existsSync(join(draft, 'index.md')) && !existsSync(join(draft, 'index.mdx'))) fail(`No draft found at ${draft}.`)
for (const entry of readdirSync(draft)) {
  if (lstatSync(join(draft, entry)).isSymbolicLink()) fail(`${entry} in the draft is a link. Use real files.`)
}

const work = mkdtempSync(join(tmpdir(), 'ben-draft-preview-'))
const cleanup = () => { try { rmSync(work, { recursive: true, force: true }) } catch {} }
const keep = ['astro.config.mjs', 'tsconfig.json', 'package.json', 'src', 'public']
for (const item of keep) cpSync(join(siteRoot, item), join(work, item), { recursive: true, dereference: false })
symlinkSync(join(siteRoot, 'node_modules'), join(work, 'node_modules'), 'dir')
const target = join(work, 'src/content/projects', name)
if (existsSync(target)) { rmSync(work, { recursive: true, force: true }); fail(`A published project already uses "${name}".`) }
cpSync(draft, target, { recursive: true })

const port = process.env.DRAFT_PORT ?? '4330'
console.log(`Draft preview (private, this Mac only): http://127.0.0.1:${port}/${name}\nPress Ctrl+C to stop. The temporary copy is deleted afterwards.`)
const env = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', PUBLIC_DRAFT_PREVIEW: '1' }
const astro = join(siteRoot, 'node_modules/.bin/astro')
const build = spawnSync(astro, ['build'], { cwd: work, stdio: 'inherit', env })
if (build.status !== 0) { cleanup(); fail('The draft did not build. Read the message above, fix index.md and try again.') }
const child = spawn(astro, ['preview', '--host', '127.0.0.1', '--port', port, '--ignore-lock'], { cwd: work, stdio: 'inherit', env })
const stop = () => { child.kill('SIGTERM') }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
child.on('exit', code => { cleanup(); process.exit(code ?? 0) })
