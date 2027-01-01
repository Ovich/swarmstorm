# Releasing Swarmstorm

Swarmstorm reaches its users as a Claude Code plugin, installed from this repository
acting as its own marketplace. Codex installs it from the same marketplace file,
`.claude-plugin/marketplace.json`, and reads its own manifest, `.codex-plugin/plugin.json`;
Cursor installs it as a clone and reads `.cursor-plugin/plugin.json`. Two properties of
that channel decide whether a change you push actually arrives, and both are easy to get
wrong silently.

## The version is the delivery

Claude Code caches an installed plugin by its *resolved version*, under
`~/.claude/plugins/cache/swarmstorm/swarmstorm/<version>/`. On update it compares the
version the marketplace declares against the one the user already has, and **skips the
plugin when they match** — no diff is consulted, no commit SHA is compared.

`version` is declared twice, and `.claude-plugin/plugin.json` silently wins over
`.claude-plugin/marketplace.json`. A bump in the marketplace entry alone changes
nothing.

So: **push without bumping `version` and no existing user receives the change.** They
will run `/plugin marketplace update`, watch it succeed, and keep running the old code.
Everyone who installs fresh gets the new code, which makes the failure invisible from
the maintainer's side — the bug reports come only from people who installed early.

Codex caches the same way, under `~/.codex/plugins/cache/swarmstorm/swarmstorm/<version>/`,
from the version in `.codex-plugin/plugin.json`. Cursor runs the clone as it is; its
manifest carries the version for its marketplace.

Bump `version` in all four manifests, to the same value, on every release. The npm package
`swarmstorm` (`packages/cli/package.json`) carries the same version, written by `ci/sync-version.mjs`.
The skills pin the major only (`T="npx -y swarmstorm@<major>"`), so a patch or minor reaches them through npm
alone; a new major is written into them only once `npm view swarmstorm@<major>` answers. The CLI stays additive
within a major: `ci/cli-surface-check.mjs` (in release-check and the pack job) fails on any call a skill
writes that the built CLI does not know, and `sync-version.mjs --check` on an exact pin or a bare `swarmstorm <tool>`. Not on every
commit — on every release.

The three `plugin.json` files list the same skills, each in its harness's terms. Claude
Code and Cursor scan one level under each listed folder, so a new skill group goes into
`.claude-plugin/plugin.json` and `.cursor-plugin/plugin.json` both (today `align`, `build`,
`check`, `agent`, `guides`), since a listed `skills` replaces the default scan. Codex walks `./skills/` to any depth and needs no
change.

**Which number moves.** The last one, on every release, whatever the release holds. The
major and the minor move only on the person's word.

## The code ships on npm, never in the plugin

The code lives in `packages/` (npm workspaces, one lock at the root: `npm ci` there installs
every package). Each package builds into its own folder (`packages/aiview/dist/`, the UI, and
`dist-cli/`, the CLI and the one server, swarm's BoardReader bundled in; `packages/swarm-board/dist-cli/`;
`packages/tools/dist/`), never committed, and `packages/cli` packs them into the npm package
`swarmstorm`. The plugin carries prompts only: the skills run the tools as
`npx -y swarmstorm@<major>`, so **a change to the code reaches users only once its npm release is
published.**

## The sequence

Read the open feedback notes first, `npx -y swarmstorm@2 feedback list`, and the repository's issues: what this release
fixes is closed once it is published, `npx -y swarmstorm@2 feedback close <number> "fixed in <version>"`.

```bash
# bump "version" to the SAME value in all four:
#   .claude-plugin/plugin.json
#   .claude-plugin/marketplace.json
#   .codex-plugin/plugin.json
#   .cursor-plugin/plugin.json
node ci/sync-version.mjs                   # carries the version into packages/cli; a new major into the skills once on npm
npm ci                                          # the one root lock, every package
                                                # the bump changes what the packages build (the board's version.json):
                                                # release-check below rebuilds them from it
node ci/release-check.mjs                  # builds packages/* from the lock, then: the versions agree,
                                                # and every package's tests pass, the skills pin the major,
                                                # and every call they write is one the built CLI knows
                                                # (the skills' scripts are packages/tools, tested by its `test`)
git add -A && git commit -m "release: v<version>" -m "<notes>"   # *The release notes*, below
claude plugin validate .                        # manifests, skills, commands
git push                                        # the tag is created for you
```

**The release notes are the release commit's body.** Two to five bullets, one line each, on what
changes for the user, never a list of commits; an outside contributor is credited with their pull
request; a release with nothing visible says `Internal changes only.` Once npm has published,
`tag-release.yml` creates the GitHub release from them; a manual run of that workflow creates a missing one. There is no `CHANGELOG.md`: the notes live
in one place.

**The npm release follows the tag.** `.github/workflows/tag-release.yml`, once it has pushed a
`swarmstorm--v<version>` tag, calls `.github/workflows/npm-package.yml` (a tag pushed with
`GITHUB_TOKEN` starts no workflow of its own): it packs `swarmstorm` and proves the tarball on
every release, and publishes it only when the
repository variable `NPM_PUBLISH` is `on` and the person approves the run in the `npm`
environment. The agent never publishes. 2.4.74 was published by hand by the person (2026-12-09). Until a version is published, the skills' pinned
`npx` command finds no package: the skills tell the person and wait for it.

**The person's one-time setup**, before the first publish:

1. Claim the package name with a first manual `npm publish` of `swarmstorm` from their own
   npm account.
2. On npmjs.com, add a trusted publisher to the package: GitHub Actions, repository
   `Ovich/swarmstorm`, workflow `tag-release.yml` (the calling workflow, which npm checks,
   not `npm-package.yml`), environment `npm`.
3. On GitHub, create the environment `npm` with themselves as required reviewer.
4. Set the repository variable `NPM_PUBLISH` to `on`.

The tag is not yours to make. `.github/workflows/tag-release.yml` watches the four
manifests on `main`; when the version they agree on has no `swarmstorm--v<version>` tag,
it creates and pushes one. A push that touches those files without changing the version
is a no-op, so editing a description or a keyword costs nothing. Before tagging, it runs
`node ci/release-check.mjs --dist` again, so a source that does not build is never
tagged; the npm package it then publishes carries npm's provenance. The workflow fails loudly
on the one case that would otherwise ship silently wrong — the manifests disagreeing,
where `plugin.json` wins at install time while the catalogue advertises the other number.

`claude plugin tag --push -m "swarmstorm %s"` does the same thing locally and remains the
fallback when Actions is unavailable. Neither it nor the workflow can tell that you failed
to bump the version at all; that part stays yours.

Verify against a real install rather than trusting the push:

```bash
claude plugin marketplace update swarmstorm
claude plugin update swarmstorm@swarmstorm        # says "up to date" if you forgot the bump
```

## What users run

```
/plugin marketplace update swarmstorm
/plugin update swarmstorm@swarmstorm
```

then **restart Claude Code** — an update applies only to sessions started afterwards.
Users with background marketplace refresh still need the second command and the restart.

In Codex, `codex plugin marketplace upgrade swarmstorm`, then a new session. In Cursor,
`git -C ~/.cursor/plugins/local/swarmstorm pull`, then **Developer: Reload Window**.

## Notes

- swarm builds its CLI only, `packages/swarm-board/dist-cli/cli.mjs`; it has no page. The board's page is aiview's, so a release that changes swarm's board
  reader or the board's page rebuilds aiview too, or ships the old board.
- The data home (`$SWARMSTORM_HOME`, or `swarmstorm_appdata` in the OS home) is never
  touched by an update. Documents and the index survive every release.
- Dropping `version` from every manifest is the alternative delivery model: git sources
  then resolve to the commit SHA and every push becomes an update. It removes the bump
  from this procedure and removes release points along with it.
