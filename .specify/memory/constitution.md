<!-- SYNC IMPACT REPORT
Version change: (blank template) → 1.0.0
Added sections:
  - Core Principles (I–V)
  - Technology & Quality Standards
  - Development Workflow
  - Governance
Modified principles: N/A (initial ratification)
Removed sections: N/A
Templates checked:
  ✅ plan-template.md — Constitution Check gate references generic principle verification; no outdated agent-specific language found
  ✅ spec-template.md — Requirements/success criteria structure compatible with TDD-first approach
  ✅ tasks-template.md — Test-first ordering (write tests → fail → implement) already present
Follow-up TODOs: None. All fields resolved.
-->

# WEP Constitution

## Core Principles

### I. Test-First (NON-NEGOTIABLE)

TDD is mandatory for all feature work. The cycle is strictly enforced:

- Tests MUST be written and reviewed before any implementation begins.
- Tests MUST be observed to fail before implementation starts (red phase).
- Implementation brings tests to green; then refactor.
- No feature is considered complete until its tests pass and cover the acceptance scenarios in the spec.
- Unit, integration, and contract tests are all valid test types; the appropriate level is determined per feature in the plan.

**Rationale**: Catching design problems at the test-writing stage is an order of magnitude cheaper than post-implementation. TDD is the primary quality gate for WEP.

### II. Separation of Concerns

Frontend and backend are treated as independent deployable units connected through a versioned API contract.

- The backend MUST expose its functionality exclusively through a defined API (REST or equivalent).
- The frontend MUST NOT contain business logic; it is a presentation and interaction layer only.
- Shared types or schemas MUST live in a dedicated contracts layer, not duplicated across sides.

**Rationale**: Keeping the boundary explicit allows frontend and backend work to proceed in parallel and makes each side independently testable.

### III. API Contract Integrity

API contracts are the source of truth for frontend–backend communication.

- Contracts MUST be defined (and reviewed) before implementation of either side begins.
- Breaking changes to a contract MUST be versioned and coordinated across both sides before merging.
- Contract tests MUST exist for every defined endpoint.

**Rationale**: Undocumented or casually changed contracts are the most common source of integration bugs in web applications.

### IV. Simplicity / YAGNI

Start with the simplest implementation that satisfies the current requirement.

- No abstractions, patterns, or infrastructure added speculatively for future requirements.
- Three similar lines of code is acceptable; premature DRY extraction is not.
- Any complexity introduced beyond the simplest solution MUST be justified in the plan's Complexity Tracking table.

**Rationale**: Speculative complexity compounds — it slows current work, obscures intent, and is rarely as useful as anticipated.

### V. Security by Default

Security is a first-class concern woven into every layer, not added after the fact.

- All user input MUST be validated at system boundaries (API endpoints, form submissions).
- Authentication and authorization MUST be designed before implementation begins.
- OWASP Top 10 risks MUST be considered during spec and plan phases for every feature that touches user data or auth flows.
- Sensitive data (credentials, tokens, PII) MUST never be logged or committed to source control.

**Rationale**: Security retrofits are expensive and error-prone. Treating security as a day-one constraint prevents the most common vulnerability classes.

## Technology & Quality Standards

- **Project type**: Web application — separate frontend and backend with a versioned API contract layer.
- **Code review**: All changes require at least one peer review. Constitution compliance is a mandatory review checklist item.
- **Definition of Done**: A task is done when: implementation is complete, all relevant tests pass, the feature works as specified in the acceptance scenarios, and no new linting/type errors are introduced.
- **Dependency management**: New runtime dependencies MUST be justified in the PR. Dev/test dependencies require no justification.
- **Environments**: Changes MUST pass in a local development environment before being merged. CI is required before production deployment.

## Development Workflow

- Feature work begins with a spec (`/speckit-specify`) and plan (`/speckit-plan`) before any code is written.
- Tasks are generated from the plan (`/speckit-tasks`) and tracked to completion.
- The TDD cycle (Principle I) is followed within each task that produces executable code.
- Branches follow the naming convention `###-short-description` as defined in plan.md.
- Commits are made at logical checkpoints — typically after each task or small group of related tasks — with descriptive messages.
- Complexity exceptions require an entry in the plan's Complexity Tracking table before implementation.

## Governance

- This constitution supersedes all other stated practices. Where a conflict exists, the constitution wins; the conflicting guidance must be updated.
- Amendments require: a documented rationale, a version bump per the semantic versioning policy below, and propagation to affected templates and guidance files.
- **Versioning policy**:
  - MAJOR: Principle removed, redefined, or scope changed in a backward-incompatible way.
  - MINOR: New principle or section added, or materially expanded guidance.
  - PATCH: Clarifications, wording fixes, non-semantic refinements.
- All PRs and plan reviews MUST verify compliance with the active constitution version.
- Constitution reviews are recommended at the start of any significant new feature or quarterly, whichever comes first.

**Version**: 1.0.0 | **Ratified**: 2026-06-23 | **Last Amended**: 2026-06-23
