# Working on Ben’s portfolio

Keep this file accurate as the site evolves. Also read the README and docs/components.md.

- Develop with a pinned Node version, npm and static Astro. Use strict TypeScript, HTML and plain CSS. Use isolated client scripts only for interactions. No runtime CMS, paid services or Framer dependencies.
- Keep the design in src/styles/theme.css. Read project records from src/content/projects/<slug>/index.md or index.mdx. One file drives the card, page, related links and metadata. Never maintain a second list of published projects.
- Keep the site local until Ben explicitly approves release. Never push a branch, migrate DNS or change billing as part of a design edit. No blanket staging. Review named paths and outgoing history.
- Never access or upload Mac-only drafts, originals, secrets or private inventories. Use synthetic examples in isolation. Do not attach private files to a model session, run a tunnel or start a server on all interfaces.
- Document new blocks, their inputs, a real example and their accessibility behaviour. Keep keyboard operation, visible focus, reduced motion and meaningful image descriptions.
- For a change, run npm run check, npm run build and the relevant tests. For layout work run npm run test:visual on the approved platform. Inspect the differences. Never update snapshots merely to make tests pass.
- Continue to serve the withdrawal notice with noindex. No withdrawn case study, site generator traces, private preview routes or raw source URLs belong in the public build.
- Report changed files, commands run, test failures and untested browsers in plain Australian English. Update these conventions if script names or project paths change.

## Commands and paths (keep current)

- `npm run check`, `npm run build`, `npm test` (needs a build), `npm run test:visual`, `npm run rehearse`, `npm run release:check`.
- Drafts: `npm run new:project -- <name>` and `npm run preview:draft -- <name>`. Default root `~/Sites/Ben-Private/drafts` (override with `DRAFTS_ROOT`, for tests use a dummy root under /tmp). Never read Ben's real drafts.
- Astro 7 backgrounds `dev`/`preview` when it detects an AI agent. Pass `--ignore-lock` to keep a server in the foreground.
- Git hooks live in `scripts/git-hooks` (`npm run hooks:install`). The pre-push hook needs `BEN_APPROVED_PUSH=yes`, which only Ben may give.
