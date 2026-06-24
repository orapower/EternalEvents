# Implementation Plan: Invitation Delete

**Branch**: `002-invitation-delete` | **Date**: 2026-06-24 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-invitation-delete/spec.md`

---

## Summary

Add the ability to permanently delete invitation records (guest ↔ event assignments) from the wedding planning application. Deletion is destructive and immediate — no soft-delete or undo.

**Key discovery**: The single-invitation delete endpoint (`DELETE /api/weddings/:weddingId/invitations/:invitationId`) is already fully implemented in the backend. The work is therefore:
1. **US1**: Frontend-only — add a delete button to `EventGuestList.tsx`
2. **US2**: New backend endpoint + frontend "Remove from all events" action in `GuestRow.tsx`
3. **US3**: New backend endpoint + frontend "Remove all guests" button in event column header on `EventsPage.tsx`

No database migrations are required. See [research.md](research.md) for full findings.

---

## Technical Context

**Language/Version**: Node.js 20 LTS (backend) · React 18 (frontend) · TypeScript 5

**Primary Dependencies**: (same as `001-eternal-events` — no new dependencies)
- Backend: Express 4, Sequelize 6, pg, express-validator, jsonwebtoken, bcryptjs
- Frontend: React 18, Vite, React Router v6, @dnd-kit/core, TypeScript 5
- Testing: Jest + Supertest (backend) · Vitest + React Testing Library (frontend)

**Storage**: PostgreSQL — no schema changes

**Testing**: Jest + Supertest for new contract and integration tests; no new frontend tests required for this feature (delete interactions are thin wrappers on existing patterns)

**Target Platform**: A2 Hosting shared plan (same as feature 001)

**Project Type**: Web application — REST API backend + React SPA frontend

**Performance Goals**: Delete operations must complete in under 500ms (consistent with existing API targets). UI reflects change immediately on success without full page reload.

**Constraints**: Same shared-hosting constraints as feature 001. Bulk deletes use `Invitation.destroy({ where: {...} })` which issues a single `DELETE ... WHERE ...` — appropriate for the scale (hundreds of invitations per wedding).

**Scale/Scope**: Hundreds of invitations per wedding; bulk deletes will touch at most one event's or one guest's assignments at a time.

---

## Constitution Check

*GATE: Must pass before implementation. Re-checked after Phase 1 design.*

| Principle | Gate | Status | Notes |
|-----------|------|--------|-------|
| **I. Test-First** | New contract and integration tests written before implementation code | ✅ PASS | Two new backend endpoints require contract tests; TDD cycle enforced in tasks |
| **II. Separation of Concerns** | Delete logic in `invitationsController.ts`; frontend only calls the API | ✅ PASS | No business logic in frontend; controller handles authorization + deletion |
| **III. API Contract Integrity** | New bulk endpoints defined in `contracts/invitations-delete.md` before implementation | ✅ PASS | Contracts defined in Phase 1 of this plan |
| **IV. Simplicity / YAGNI** | No soft-delete, audit log, or undo mechanism; no new abstractions | ✅ PASS | Plain `Model.destroy()` calls; reuse existing authorization middleware |
| **V. Security by Default** | Authorization enforced: verify guest/event belongs to wedding before deletion; cross-wedding delete returns 404 | ✅ PASS | Same guestId ownership check pattern used in existing `remove` function |

*Post-design re-check*: All principles confirmed. No violations introduced.

---

## Project Structure

### Documentation (this feature)

```text
specs/002-invitation-delete/
├── plan.md              # This file
├── research.md          # Technology findings + what's already implemented
├── data-model.md        # Entity reference (no schema changes)
├── quickstart.md        # Manual + automated validation scenarios
├── contracts/
│   └── invitations-delete.md  # Three deletion endpoint contracts
├── checklists/
│   └── requirements.md  # Spec quality checklist (all passed)
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Source Code (affected files only)

```text
backend/
├── src/
│   ├── controllers/
│   │   └── invitationsController.ts    # Add removeByGuest, removeByEvent functions
│   └── routes/
│       ├── invitations.ts              # No change needed (single delete already wired)
│       ├── guests.ts                   # Add DELETE /:guestId/invitations route
│       └── events.ts                   # Add DELETE /:eventId/invitations route
└── tests/
    ├── contract/
    │   └── invitations.test.ts         # Add tests for 2 new bulk endpoints
    └── integration/
        └── invitation-delete.test.ts   # New: end-to-end deletion scenarios

frontend/
└── src/
    └── components/
        ├── events/
        │   └── EventGuestList.tsx      # Add delete button per invitation row
        └── guests/
            └── GuestRow.tsx            # Add "Remove from all events" button
    └── pages/
        └── EventsPage.tsx              # Add "Remove all guests" button per event column
```

---

## Implementation Notes

### Backend: `removeByGuest` (US2)

```
DELETE /api/weddings/:weddingId/guests/:guestId/invitations
```

1. Verify `guestId` belongs to `weddingId` (`Guest.findOne({ where: { id, weddingId } })`)
2. If not found → 404
3. `Invitation.destroy({ where: { guestId } })` — deletes all in a single query
4. Return 204

Route lives on the guests router at `/:guestId/invitations` (DELETE method), which is already mounted at `/api/weddings/:weddingId/guests` in `app.ts`.

### Backend: `removeByEvent` (US3)

```
DELETE /api/weddings/:weddingId/events/:eventId/invitations
```

Same pattern:
1. Verify `eventId` belongs to `weddingId`
2. If not found → 404
3. `Invitation.destroy({ where: { eventId } })`
4. Return 204

Route lives on the events router at `/:eventId/invitations` (DELETE method).

### Frontend: EventGuestList delete button (US1)

Add a `× Remove` button to each invitation `<li>` in `EventGuestList.tsx`. On click: `confirm()` → `api.delete(...)` → call `onStatusChange()` to reload. Keep button small (`btn-sm btn-danger-sm`) consistent with other danger actions.

### Frontend: GuestRow "Remove from all events" (US2)

Add a button in the `guest-actions` div. On click: `confirm()` → `api.delete(/api/weddings/:id/guests/:guestId/invitations)` → call `onChanged()`. Show only when `guest.invitations.length > 0`.

### Frontend: EventsPage "Remove all guests" (US3)

Add a button in each event column header (`.event-column-actions`). On click: `confirm()` → `api.delete(/api/weddings/:id/events/:eventId/invitations)` → `load()`. Show only when `ev.invitations.length > 0`.

---

## Complexity Tracking

No constitution violations. No complexity exceptions required.
