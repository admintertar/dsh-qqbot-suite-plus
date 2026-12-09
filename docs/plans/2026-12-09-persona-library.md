# Persona Library Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the single persona card and per-scope prompt textareas with a persona library and private/group persona selectors.

**Architecture:** Store persona entries and both scope selections in plugin config. The settings UI edits the library and selectors through the existing config RPC. Session prompt installation lazily resolves the selected entry by scope, so edits and selection changes affect active sessions.

**Tech Stack:** TypeScript, Schemastery, Cordis system-prompt sections, React settings UI, Vitest.

---

### Task 1: Replace the config model and validation

- Add persona entry schema and config fields `personas`, `directPersonaId`, and `groupPersonaId`.
- Add RPC validation for persona count, unique IDs, names, content length, and valid selections.
- Remove `personaCard`, `groupPrompt`, and `directPrompt` from the config surface.
- Update config and RPC tests.

### Task 2: Add persona library management to settings

- Replace the persona-card editor with create, select, edit, and delete controls.
- Replace the private and group prompt textareas with persona selectors.
- Ensure deleting a selected persona clears affected selections.
- Update config draft tests for the new fields.

### Task 3: Resolve selected personas in active sessions

- Resolve the selected persona content by the session scope through a lazy getter.
- Remove the extra-prompt section and scene-tag parsing from the prompt integration.
- Update prompt and session tests for private/group selection and live edits.

### Task 4: Update project-facing documentation and verify

- Update README config tables and the persona requirement issue.
- Run focused tests, full tests, typecheck, and build.
