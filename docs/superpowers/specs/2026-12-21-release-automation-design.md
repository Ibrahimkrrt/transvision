# Release automation design

Date: 2026-12-21. Size: small change.

## Intent

Merged work should reach npm without anyone asking for a release. The owner ships with one click when they choose to: they merge a release PR that a bot keeps up to date.

## Goals, non-goals, anti-goals

- Goal: version, CHANGELOG, git tag, GitHub Release and npm publish (with provenance) all come from merging one bot-maintained PR.
- Non-goal: publishing on every merge to `main` (semantic-release was rejected for that reason).
- Anti-goal: anything that needs a bypass of the `main` ruleset (squash only, linear history, required `build` and `conventional-title` checks, branch up to date).

## Approaches

- **A. release-please (picked by the owner).** A bot keeps a release PR open, updates it on every merge, and publishes when it is merged. You choose when to ship, and it needs no ruleset bypass.
- B. semantic-release: publishes on every merge and has to push a version commit to `main`, which the ruleset blocks. Rejected.
- C. Changesets: needs a hand-written note in every PR. Rejected because it is manual work.

## Design

- `release-please-config.json` and `.release-please-manifest.json` at the repo root. Package path `.` with `release-type: simple`, so the private workspace `package.json` (0.0.0) is never bumped. `extra-files` bumps `$.version` in `projects/transvision/package.json`. Manifest starts at `0.1.1` (tag `v0.1.1` exists).
- Tags stay `vX.Y.Z` (`include-component-in-tag: false`), so the existing tag check keeps passing.
- `bump-minor-pre-major: true`: while on 0.x, a breaking change bumps the minor version, not 1.0.0.
- PR title `chore: release ${version}`, so it passes `conventional-title`.
- Changelog sections: Features (`feat`), Bug Fixes (`fix`), Performance (`perf`). `chore`, `docs`, `ci` and `test` stay hidden.
- Workflow file stays `.github/workflows/release.yml`, because npm trusted publishing is bound to that file name. Trigger changes from `release: published` to `push` on `main`.
  - Job `release-please`: `googleapis/release-please-action@v5` with token `secrets.RELEASE_PLEASE_TOKEN`.
  - Job `publish` runs only when `release_created` is true. It keeps today's steps: npm ci, test, build, tag-matches-version check, skip-if-already-published, `npm publish --provenance --access public`. The prerelease `next` tag path is dropped.
- `RELEASE_PLEASE_TOKEN`: a fine-grained token the owner creates (this repo only, Contents and Pull requests read/write). It is needed because PRs opened with `GITHUB_TOKEN` do not trigger the required checks.
- CHANGELOG: the hand-written `[Unreleased]` section is removed. The first generated release, 0.2.0, lists #49, #50 and #51 from their PR titles.
- The playground's `transvision` dependency is left to the existing Dependabot playground group after each publish.

## Left to the builder

Exact workflow YAML, pinning actions by SHA if the repo already does, and the README or docs note on how releasing works.
