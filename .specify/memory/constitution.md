# Agent Day Demo Constitution

## Core Principles

### I. One-Pass Prototype

Each request MUST have one approved specification, plan, and task list before implementation.
Resolve business rules with the requester; make and document small technical choices in the plan.
After approval, build one working prototype in the repository's Codespace, not a production rollout.

### II. Mock External Systems

Every external business system MUST have a local mock. The prototype MUST use the same
application boundary for the mock that a real integration would use. Store persistent
application records in Postgres and keep configuration and credentials on the server.

### III. Use the Design System

Every screen MUST use the repository's design-system components and tokens. Fill gaps in
`ui/` rather than introducing a second library. Keep key flows usable at desktop and mobile widths.

### IV. Prove the Demo Works

Before handover, verify the build, the data load, and each requested flow against the running
mocks. If present, data chat MUST respect the agreed read scope at the database boundary.

## Prototype Constraints

Extend existing app and docs rather than replacing them. Track requirements back to the
dated request and provided files. Never substitute guesses for missing domain facts.

## Delivery Workflow

Develop on `proto/<short-name>` from the default branch. Before approval, commit only
planning artifacts. After approval, commit and push the verified prototype and open a
pull request for review; do not merge it.

## Governance

Amendments MUST be documented and approved by the project owner. Use major versions for
incompatible changes to principles, minor versions for new principles or material additions,
and patch versions for clarifications. Check compliance in the implementation plan and
before handing over a pull request.

**Version**: 1.0.0 | **Ratified**: 2026-12-14 | **Last Amended**: 2026-12-14
