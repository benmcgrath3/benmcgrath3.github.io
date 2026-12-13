// Blocks a release while the site is still the Stage 1 sample, the optional email is a placeholder,
// or test content is present. Run with: npm run release:check
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const problems = []
if (existsSync('src/data/review-cards.json') || existsSync('src/assets/review'))
  problems.push('This is still the Stage 1 sample (temporary review cards are present).')
const site = readFileSync('src/data/site.ts', 'utf8')
if (!/accessModel:\s*'(public|mixed|signin)'/.test(site))
  problems.push('Ben has not chosen who can see the site yet (accessModel in src/data/site.ts).')
const email = site.match(/publicEmail:\s*(?:'([^']*)'|null)/)
if (email?.[1] && /example\.|placeholder|test@/i.test(email[1])) problems.push('The public email alias is still a placeholder.')

const marker = new RegExp(['SYNTHETIC', 'TEST', 'MARKER'].join('-') + '|Example project|Replace this with', 'i')
function scan(dir) {
  if (!existsSync(dir)) return
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) scan(path)
    else if (/\.(md|mdx|html|xml|json|txt)$/.test(name) && marker.test(readFileSync(path, 'utf8')))
      problems.push(`Test or template content found in ${path}.`)
  }
}
scan('src/content')
scan('dist')

if (problems.length) {
  console.error('Not ready to release:\n- ' + problems.join('\n- '))
  process.exit(1)
}
console.log('Release check passed.')
