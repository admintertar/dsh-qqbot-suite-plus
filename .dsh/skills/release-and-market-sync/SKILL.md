---
name: release-and-market-sync
description: Use when preparing or publishing a new dsh-qqbot-suite-plus version, creating a GitHub Release, or updating its awesome-dsh-plugin market entry. Keeps package versions, release assets, and the market tarball PR in sync.
---

# Release and market sync

Use this workflow whenever the user asks to release, publish, or update the plugin version. Complete the package release and market entry update as one task.

## 1. Inspect the repository

- Read package.json, package-lock.json, pnpm-lock.yaml, CHANGELOG.md, and CHANGELOG_EN.md. Check the current branch, working tree, latest release, and existing tags.
- Preserve unrelated user changes. Do not release uncommitted feature work unless the user asks for it. Identify the commit that the release should contain.
- Pick the next version based on the changes and existing version history. Keep all plugin package version fields and lockfiles consistent.
- Move relevant entries from 未发布 / Unreleased into a dated version section in both changelogs. Keep the languages aligned.

## 2. Validate and package

- Run the repository build, type checks, lint, and tests that apply to the release. Resolve release-blocking failures before publishing.
- Run npm pack --dry-run and inspect the files included in the package.
- Create the versioned archive with npm pack. Confirm its filename and the packaged package.json version.

## 3. Publish the GitHub Release

- Create a GitHub Release for tag v<version> pointing at the intended commit. Use the matching changelog section for release notes.
- Attach the generated dsh-qqbot-suite-plus-<version>.tgz asset. Do not use GitHub source-code ZIP as the tarball.
- Verify the release page, tag, asset name, upload status, and download URL. The market tarball URL must be:

  https://github.com/admintertar/dsh-qqbot-suite-plus/releases/download/v<version>/dsh-qqbot-suite-plus-<version>.tgz

## 4. Update the market entry

- Read the latest main of awesome-dsh-plugin/awesome-dsh-plugin and preserve existing fields. The entry is data/plugins/admintertar__dsh-qqbot-suite-plus.yml.
- Update its tarball field to the exact asset URL. Do not add a hand-written version or npm field. The market derives the version from the package manifest inside the pinned tarball.
- If direct push access is unavailable, create or update a fork branch based on latest upstream main, then open a pull request targeting main. Ensure the PR only contains the intended catalog change.
- Check that the branch is current with upstream before opening the PR. Resolve conflicts by rebasing or recreating it from current upstream. Do not submit a PR marked dirty or unmergeable.
- Verify the registry validator and PR checks. Report whether the PR is open, merged, or blocked. A created PR does not mean the market update is complete.

## 5. Finish with verification

- Verify that the GitHub Release asset is downloadable and contains the expected package version.
- Verify that the market entry points to that same asset URL. After the PR merges and registry rebuilds, verify the published market version when possible.
- Summarize package version, release URL, tarball URL, market PR URL, and any remaining review or propagation step.
