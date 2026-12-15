# Contributing

Thanks for your interest in Transvision.

## Development setup

```bash
npm ci
npm test
npm run build
```

Run `npm run format` before committing; CI runs `npm run format:check`.

## Workflow

1. Fork the repository and create a branch from `main`.
2. Make your change, with tests, and open a pull request against `main`.
3. `main` is protected: direct pushes are blocked and every change lands through a pull request.
4. Pull requests are squash-merged and the PR title becomes the commit message on `main`.

Questions go to [Discussions](https://github.com/Ibrahimkrrt/transvision/discussions), bugs to [Issues](https://github.com/Ibrahimkrrt/transvision/issues).

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `chore:`, with an optional scope, for example `fix(edit): keep overlay open on save error`. Reference GitHub issues as `#123`. Because PRs are squash-merged, the PR title must follow this format; CI enforces it.

## Pull requests

Pull requests must pass CI (format check, tests, build). Add or update specs for any behavior change.

## Releases

The maintainer bumps the version in `projects/transvision/package.json` and updates `CHANGELOG.md`, then merges that change. Creating a GitHub Release with the tag `vX.Y.Z` (matching the package version) triggers the release workflow, which runs the tests, builds, and publishes to npm with provenance. Prereleases are published under the `next` dist-tag. Publishing uses npm trusted publishing (OIDC from GitHub Actions), so no npm token is stored in the repository. If the version is already on npm, the workflow skips the publish step.

## Code of Conduct and security

This project follows the [Code of Conduct](CODE_OF_CONDUCT.md). Report vulnerabilities privately as described in the [Security Policy](SECURITY.md), never in public issues.

## License

Transvision is licensed under Apache-2.0. By submitting a contribution you agree that it is licensed under the same terms (inbound = outbound).
