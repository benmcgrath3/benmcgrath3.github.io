// npm run hooks:install — points Git at scripts/git-hooks. Run once after the site becomes a Git repository.
import { spawnSync } from 'node:child_process'
const inRepo = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { encoding: 'utf8' }).stdout.trim() === 'true'
if (!inRepo) { console.log('This folder is not a Git repository yet. Nothing to install.'); process.exit(0) }
const r = spawnSync('git', ['config', 'core.hooksPath', 'scripts/git-hooks'], { stdio: 'inherit' })
if (r.status === 0) console.log('Safety hooks installed: private files and test content cannot be committed, and pushes need approval.')
process.exit(r.status ?? 1)
