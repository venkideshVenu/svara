# Maintaining Svara

## GitHub setup

After the first successful CI run, configure a ruleset for `main` that blocks force pushes and deletion and requires the three **Check Node** jobs listed in [CI](../.github/workflows/ci.yml). Keep the required check names in sync when changing the Node matrix. Allow the sole maintainer to merge without a second reviewer until another reviewer is available.

Enable private vulnerability reporting, Dependabot alerts and security updates in repository settings. Verify the reporting link from a contributor account. Review weekly dependency pull requests and keep Actions pinned to full commit hashes.

## Cut a release

1. Start from a clean, green `main`. Review changes since the last tag, including any new asset licenses. For the first release, review the full history.
2. In a release branch, update the package and lockfile versions together with `npm version X.Y.Z --no-git-tag-version` if the version changes. Summarize user-visible changes and known limitations in the release PR.
3. Run `npm ci`, `npm run check` and `npm run preview`. Follow the [manual checks](../CONTRIBUTING.md#verify-your-change). Load each route directly and reload it.
4. After merging and passing CI, tag the verified commit as `vX.Y.Z` and publish GitHub release notes with the matching source link. Record which tag is deployed.
5. Build from that tag and serve the contents of `dist/` at the root of a static HTTPS site with directory indexes. Keep the corresponding source, build instructions and license available alongside the release. Do not redirect all routes to the home page.
6. Check the live site for broken assets, microphone access and stale HTML. If needed, redeploy the previous known-good build and document the regression. Never move an existing release tag.
