# DSH QQ Bot Suite Plus Market Listing Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Prepare the plugin for an unambiguous Awesome DSH Plugin and dsh-market listing under the package name `dsh-qqbot-suite-plus`, including five user-provided screenshots.

**Architecture:** Keep the GitHub repository and product branding unchanged while updating the installable package identity and every runtime lookup that depends on it. Store sanitized screenshots in the plugin repository and declare them with the root `screenshots.json`. Add a single curated-registry YAML entry in a separate PR branch.

**Tech Stack:** TypeScript, Cordis bundle metadata, pnpm/npm lockfiles, PNG screenshots, YAML registry entry.

---

### Task 1: Rename the installable package identity

Update the package manifest, install patch, development bundle config, detail action package match, test-package prep helper, installer defaults, and profile symlink lookup. Keep legacy `dsh-qqbot-suite` detection so existing installations remain discoverable. Refresh `package-lock.json` and generated `lib/` artifacts.

### Task 2: Add the screenshots

Copy the five user-supplied screenshots into `assets/screenshots/` in basic, private, group, voice, drawing order. Redact the visible AppID, pairing token, and private group prompt while retaining each settings page. Add root `screenshots.json` with those relative paths.

### Task 3: Verify readiness and write the listing entry

Check the `dsh.bundle` manifest, screenshot count/paths, package identity references, tests, typecheck, and build. Add one YAML entry under `data/plugins/` in an Awesome DSH Plugin fork/branch, without hand-editing generated READMEs.

### Task 4: Submit the listing PR

Push the registry branch and create a PR describing the plugin accurately. Confirm required `dsh-plugin` repository topic exists before submission, and report the PR URL and review status.
