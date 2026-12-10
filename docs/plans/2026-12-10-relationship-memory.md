# Relationship and Memory Controls Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete relationship-profile privacy boundaries, add user-approved relationship proposals, and add opt-in, user-controlled expression-style learning.

**Architecture:** Keep personal state in the existing per-account and per-identity profile store. Never inject sender-specific data into a shared group Agent transcript. Expose durable profile operations through QQ commands and allow an Agent tool to create proposals only for opted-in private sessions; users must explicitly accept, reject, revise, or revoke them. Style learning stores a bounded set of observable language-form preferences and follows the same consent and confirmation flow.

**Tech Stack:** TypeScript, Cordis tools registry, QQ slash commands, atomic JSON persistence, Vitest.

---

### Task 1: Enforce the group profile privacy boundary

- Stop rendering/injecting personal relationship context for group messages.
- Keep private profile context injection and per-group profile CRUD.
- Replace the inbound test that currently expects member-specific context in a shared group Agent with tests that prove group messages carry no personal profile data.

### Task 2: Extend the personal profile store with consent and proposals

- Store per-scope automatic-update consent, pending proposals, accepted proposal metadata, and bounded style preferences.
- Validate proposal kinds, identifiers, lengths, limits, and style enums.
- Apply, revise, reject, and revoke proposals atomically. Revoke only when the current value still matches the accepted proposal.
- Add persistence, isolation, malformed-data, duplicate-submission, restart, and rollback tests.

### Task 3: Expose profile controls through QQ commands and a private-session proposal tool

- Add commands for opting in/out, listing proposals, accepting/rejecting/revising/revoking a proposal, and viewing/clearing style preferences.
- Register a Suite tool that can propose facts, relationship status, or observable style preferences.
- Resolve the active session from the tool Agent ID. Reject proposals from group sessions and sessions without explicit private opt-in.
- Test command behavior and tool scope/consent enforcement.

### Task 4: Render approved state safely and verify the full flow

- Inject approved profile facts/status/style into private chat only, with an explicit untrusted-data boundary.
- Ensure opt-out, clear, reject, revise, and revoke changes affect the next private reply.
- Run focused tests, full tests, client typecheck, and build.
