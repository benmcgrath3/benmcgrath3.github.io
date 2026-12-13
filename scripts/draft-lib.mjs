// Shared safety checks for the draft workflow. Drafts live outside this site folder.
import { existsSync, lstatSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve, relative, isAbsolute, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const siteRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
export const draftsRoot = resolve(process.env.DRAFTS_ROOT ?? join(homedir(), 'Sites', 'Ben-Private', 'drafts'))

export function fail(message) {
  console.error(message)
  process.exit(1)
}

/** Lower-case words joined by single hyphens. This becomes the web address. */
export function checkName(name) {
  if (!name) fail('Give the project a name, for example: npm run new:project -- my-example')
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 60)
    fail(`"${name}" is not a safe name. Use lower-case letters, numbers and single hyphens, for example "acme-rebrand".`)
  return name
}

const inside = (child, parent) => {
  const rel = relative(parent, child)
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

/** The drafts folder must be outside the site, must not be a link, and must not live inside cloud sync. */
export function checkDraftsRoot() {
  if (inside(draftsRoot, siteRoot) || inside(siteRoot, draftsRoot))
    fail(`Drafts must live outside the site folder. ${draftsRoot} is too close to ${siteRoot}.`)
  if (/Mobile Documents|CloudStorage|Dropbox|OneDrive/.test(draftsRoot))
    fail('Keep drafts out of iCloud, Dropbox and OneDrive.')
  let path = draftsRoot
  while (path !== resolve(path, '..')) {
    if (existsSync(path) && lstatSync(path).isSymbolicLink()) fail(`${path} is a link. Use a real folder for drafts.`)
    path = resolve(path, '..')
  }
  if (existsSync(draftsRoot) && realpathSync(draftsRoot) !== draftsRoot) fail('The drafts folder path goes through a link.')
}

export function draftDir(name) {
  const dir = join(draftsRoot, name)
  if (!dir.startsWith(draftsRoot + sep)) fail('Unsafe project name.')
  return dir
}
