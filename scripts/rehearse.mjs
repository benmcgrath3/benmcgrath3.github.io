// npm run rehearse
// Section 16 test: in a throwaway copy, add an eleventh dummy project at order 15, check it lands between
// Auld and Equatorial Launch with ten related links, move it to order 95, check every list follows,
// then delete the copy and prove the real site never saw it.
import { cpSync, mkdtempSync, rmSync, symlinkSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { siteRoot } from './draft-lib.mjs'

const MARKER = ['SYNTHETIC', 'TEST', 'MARKER', '7f3a'].join('-')
const work = mkdtempSync(join(tmpdir(), 'ben-rehearsal-'))
const astro = join(siteRoot, 'node_modules/.bin/astro')
const env = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' }
try {
  for (const item of ['astro.config.mjs', 'tsconfig.json', 'package.json', 'src', 'public', 'templates'])
    cpSync(join(siteRoot, item), join(work, item), { recursive: true })
  symlinkSync(join(siteRoot, 'node_modules'), join(work, 'node_modules'), 'dir')
  const dir = join(work, 'src/content/projects/rehearsal-project')
  cpSync(join(siteRoot, 'src/content/projects/auld-family-wines'), dir, { recursive: true })
  const write = order => writeFileSync(join(dir, 'index.md'), readFileSync(join(dir, 'index.md'), 'utf8')
    .replace(/^title: .*$/m, `title: Rehearsal ${MARKER}`).replace(/^order: .*$/m, `order: ${order}`))
  const build = () => assert.equal(spawnSync(astro, ['build'], { cwd: work, env, stdio: 'ignore' }).status, 0, 'build failed')
  const cards = () => [...readFileSync(join(work, 'dist/index.html'), 'utf8').matchAll(/class="card"[^>]*href="\/([^"]+)"|href="\/([^"]+)"[^>]*class="card"/g)].map(m => m[1] ?? m[2])
  const related = page => [...readFileSync(join(work, 'dist', page + '.html'), 'utf8').split('aria-label="Other projects"')[1].matchAll(/href="\/([^"]+)"/g)].map(m => m[1])

  write(15); build()
  let order = cards()
  assert.equal(order.length, 11, 'home should show 11 cards')
  assert.deepEqual(order.slice(0, 3), ['auld-family-wines', 'rehearsal-project', 'equatorial-launch-australia'])
  assert.equal(related('rehearsal-project').length, 10, 'the new page should list ten other projects')
  assert.deepEqual(related('honeywell').slice(0, 3), ['auld-family-wines', 'rehearsal-project', 'equatorial-launch-australia'], 'related lists follow home order')
  console.log('✓ Order 15: second on the home page, ten related links, listed in every footer')

  write(95); build()
  order = cards()
  assert.deepEqual(order.slice(-2), ['rehearsal-project', 'lumination'])
  assert.equal(related('honeywell').at(-2), 'rehearsal-project', 'footers follow the new order')
  console.log('✓ Order 95: moved between Cry Baby and Lumination everywhere')
} finally {
  rmSync(work, { recursive: true, force: true })
}
assert.ok(!existsSync(work))
const grep = spawnSync('grep', ['-rl', MARKER, 'src', 'public', ...(existsSync('dist') ? ['dist'] : [])], { cwd: siteRoot, encoding: 'utf8' })
assert.equal(grep.stdout.trim(), '', 'the marker leaked into the real site')
console.log('✓ Copy deleted. The marker is not in src, public or dist. The real site still has ' +
  readdirSync(join(siteRoot, 'src/content/projects')).length + ' projects.')
