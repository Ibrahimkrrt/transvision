# Release automation implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Merging a bot-maintained release PR bumps the version, updates the CHANGELOG, tags, creates the GitHub Release and publishes `transvision` to npm.

**Architecture:** release-please in manifest mode at the repo root (`release-type: simple`) bumps `projects/transvision/package.json` through `extra-files`. The existing `release.yml` changes trigger to `push` on `main` and gets two jobs: `release-please`, then `publish`, which runs only when a release was created.

**Tech Stack:** GitHub Actions, googleapis/release-please-action v5, npm trusted publishing.

**Spec:** `docs/superpowers/specs/2026-12-21-release-automation-design.md`

## Global Constraints

- Workflow file name stays `.github/workflows/release.yml` (npm trusted publisher is bound to it).
- Tags `vX.Y.Z`, no component in tag. Manifest starts at `0.1.1`.
- Release PR title `chore: release ${version}`.
- Token: `secrets.RELEASE_PLEASE_TOKEN`.
- Actions are pinned by full commit SHA with a `# vX.Y.Z` comment, like every other workflow in the repo.
- Branch from up-to-date `main` only after PR #51 is merged. One PR.
- Commit message: one line, no body, no trailers.

## Review Focus

- Merge of a normal PR (no release): `publish` must be skipped and the workflow must be green.
- Release PR merged via squash: release-please must still detect it (label `autorelease: pending`) and create the release.
- Version already on npm (re-run): the existing skip step must still prevent a failing republish.
- Tag/version mismatch: the check must compare against the release-please `tag_name` output, no longer against `github.event.release`.
- Root `package.json` (private, 0.0.0) must never be bumped.

---

### Task 1: release-please config, workflow and docs

**Files:**

- Create: `release-please-config.json`, `.release-please-manifest.json`
- Modify: `.github/workflows/release.yml` (whole file, 61 lines), `CHANGELOG.md:7-16` (the `[Unreleased]` section), README or docs page that describes releasing (if none exists, add a short "Releasing" section to `CONTRIBUTING.md` if present, else README)
- Test: `actionlint` and JSON parse checks (no unit tests apply)

**Interfaces:**

- Produces: job outputs `release_created` and `tag_name` from job `release-please`, consumed by job `publish`.

- [ ] **Step 1: Create `.release-please-manifest.json`** with `{ ".": "0.1.1" }`.
- [ ] **Step 2: Create `release-please-config.json`** with `$schema` `https://raw.githubusercontent.com/googleapis/release-please/main/schemas/config.json`, `include-component-in-tag: false`, `bump-minor-pre-major: true`, `pull-request-title-pattern: "chore: release ${version}"`, `changelog-sections` Features (`feat`), Bug Fixes (`fix`), Performance (`perf`), with `chore`/`docs`/`ci`/`test`/`refactor`/`build`/`style` hidden, and package `"."` with `release-type: simple`, `changelog-path: CHANGELOG.md`, `extra-files: [{ "type": "json", "path": "projects/transvision/package.json", "jsonpath": "$.version" }]`.
- [ ] **Step 3: Rewrite `.github/workflows/release.yml`.** Trigger `on: push: branches: [main]`. Top-level `permissions: contents: read`. Keep the `concurrency` block. Job `release-please`: `googleapis/release-please-action` v5 pinned by SHA (resolve with `gh api repos/googleapis/release-please-action/git/ref/tags/<latest v5 tag>`, dereference if it is an annotated tag), inputs `token: ${{ secrets.RELEASE_PLEASE_TOKEN }}`, `config-file: release-please-config.json`, `manifest-file: .release-please-manifest.json`; outputs `release_created`, `tag_name`. Job `publish`: `needs: release-please`, `if: needs.release-please.outputs.release_created == 'true'`, `permissions: contents: read, id-token: write`, then the current steps unchanged except: the tag check reads `TAG: ${{ needs.release-please.outputs.tag_name }}`, and the publish step runs only `npm publish --provenance --access public` (drop the prerelease branch and the `PRERELEASE` env).
- [ ] **Step 4: CHANGELOG.** Remove the `## [Unreleased]` heading and its lines (7-16 region); keep the header paragraph and all released sections.
- [ ] **Step 5: Docs.** Add a short "Releasing" note: merge PRs with conventional titles, a release PR keeps itself up to date, merging it publishes to npm; one-time setup is the `RELEASE_PLEASE_TOKEN` secret (fine-grained, this repo, Contents and Pull requests read/write).
- [ ] **Step 6: Verify.** Run: `node -e "JSON.parse(require('fs').readFileSync('release-please-config.json'));JSON.parse(require('fs').readFileSync('.release-please-manifest.json'))"` (no output), `npx --yes actionlint .github/workflows/release.yml` or `docker run --rm -v $PWD:/repo -w /repo rhysd/actionlint` if npx has no actionlint (no findings), `npx prettier --check .` (clean). Expected: all pass.
- [ ] **Step 7: Commit.**

```bash
git add release-please-config.json .release-please-manifest.json .github/workflows/release.yml CHANGELOG.md <docs file> docs/superpowers/specs/2026-12-21-release-automation-design.md docs/superpowers/plans/2026-12-21-release-automation.md
git commit -m "ci: automate releases with release-please"
```
