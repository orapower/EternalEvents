# Tasks: Invitation Delete

**Input**: Design documents from `specs/002-invitation-delete/`

**Prerequisites**: plan.md ✅ · spec.md ✅ · research.md ✅ · data-model.md ✅ · contracts/ ✅

**Tests**: Included (Constitution Principle I — TDD mandatory)

**Key context**: The single-invitation delete backend endpoint is already implemented (`DELETE /api/weddings/:weddingId/invitations/:invitationId`). US1 requires only a frontend addition. US2 and US3 each require one new backend endpoint + one UI element.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Tests MUST fail before implementation (red → green cycle)

---

## Phase 1: Setup

**Purpose**: No new project setup needed — this feature adds to the existing Eternal Events codebase. Phase serves as a checklist verification gate.

- [X] T001 Confirm dev environment is running: `cd backend && npm run dev` and `cd frontend && npm run dev` both healthy
- [X] T002 Confirm existing invitation contract tests pass: `cd backend && npx jest tests/contract/invitations.test.ts --runInBand`

**Checkpoint**: Green baseline confirmed — ready to add new tests that initially fail.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No new models, migrations, or infrastructure required. No foundational tasks for this feature.

*(Skipped — existing Invitation model and route infrastructure is complete. See data-model.md.)*

---

## Phase 3: User Story 1 — Delete a Single Invitation (Priority: P1) 🎯 MVP

**Goal**: A user can permanently remove one guest from one event via a delete button in the event's guest list. Backend is already implemented; this phase adds missing test coverage and the frontend UI.

**Independent Test**: Navigate to Events page, expand an event's guest list, click "× Remove" on a guest, confirm, verify the guest disappears from that event but still exists on the Guests page.

### Tests for User Story 1

> **Write these tests FIRST. They must FAIL before T005 is implemented.**

- [X] T003 [US1] Extend `backend/tests/contract/invitations.test.ts`: add test `DELETE returns 404 on second delete of same invitation` (idempotency — verifies graceful handling of double-delete)
- [X] T004 [US1] Extend `backend/tests/contract/invitations.test.ts`: add test `DELETE returns 404 when invitationId belongs to a different wedding` (cross-wedding authorization)

### Implementation for User Story 1

- [X] T005 [US1] Add delete button and `handleDelete` function to `frontend/src/components/events/EventGuestList.tsx`: button labeled "× Remove" per invitation `<li>`, calls `window.confirm()`, then `api.delete(/api/weddings/:weddingId/invitations/:invitationId)`, then `onStatusChange()` to reload
- [X] T006 [US1] Style the delete button in `frontend/src/styles.css`: inline with the existing status picker, `btn-sm btn-danger-sm` class consistent with other danger actions

**Checkpoint**: User Story 1 complete. A guest can be removed from an event and the guest record persists. Both contract tests (T003, T004) must now pass.

---

## Phase 4: User Story 2 — Remove Guest from All Events (Priority: P2)

**Goal**: A user can remove a guest from every event they are assigned to in one action from the Guests page.

**Independent Test**: Assign Guest B to three events, click "Remove from all events" on their row and confirm, verify their event badges disappear and the guest still exists.

### Tests for User Story 2

> **Write these tests FIRST. They must FAIL before T009–T010 are implemented.**

- [X] T007 [US2] Extend `backend/tests/contract/invitations.test.ts`: add describe block `DELETE /api/weddings/:weddingId/guests/:guestId/invitations` with test `removes all invitations for a guest and returns 204`
- [X] T008 [US2] Extend `backend/tests/contract/invitations.test.ts`: add test `returns 204 (no-op) when guest has no invitations`
- [X] T009 [P] [US2] Extend `backend/tests/contract/invitations.test.ts`: add test `returns 404 when guestId does not belong to this wedding`
- [X] T010 [P] [US2] Create `backend/tests/integration/invitation-delete.test.ts`: add integration test `bulk guest delete removes all assignments, guest and events persist`

### Implementation for User Story 2

- [X] T011 [US2] Add `removeByGuest` export function to `backend/src/controllers/invitationsController.ts`: verify guest belongs to wedding → `Invitation.destroy({ where: { guestId } })` → 204; guest-not-found → 404
- [X] T012 [US2] Add route `router.delete('/:guestId/invitations', invitationsController.removeByGuest)` to `backend/src/routes/guests.ts`
- [X] T013 [US2] Add "Remove from all events" button to `frontend/src/components/guests/GuestRow.tsx`: in `guest-actions` div, visible only when `guest.invitations.length > 0`, calls `window.confirm()`, then `api.delete(/api/weddings/:weddingId/guests/:guestId/invitations)`, then `onChanged()`

**Checkpoint**: User Story 2 complete. All integration and contract tests for US2 must pass. A guest can be unassigned from all events in one click.

---

## Phase 5: User Story 3 — Clear All Guests from a Single Event (Priority: P3)

**Goal**: A user can remove all guest assignments from one event in a single action from the Events page, without deleting the event itself.

**Independent Test**: Add five guests to one event, click "Remove all guests" in the event column header and confirm, verify the event shows "Drop guests here" empty state and all five guests still exist on the Guests page.

### Tests for User Story 3

> **Write these tests FIRST. They must FAIL before T017–T018 are implemented.**

- [X] T014 [US3] Extend `backend/tests/contract/invitations.test.ts`: add describe block `DELETE /api/weddings/:weddingId/events/:eventId/invitations` with test `removes all invitations for an event and returns 204`
- [X] T015 [US3] Extend `backend/tests/contract/invitations.test.ts`: add test `returns 204 (no-op) when event has no invitations`
- [X] T016 [P] [US3] Extend `backend/tests/contract/invitations.test.ts`: add test `returns 404 when eventId does not belong to this wedding`
- [X] T017 [P] [US3] Extend `backend/tests/integration/invitation-delete.test.ts`: add test `bulk event delete removes all assignments, event and guests persist`

### Implementation for User Story 3

- [X] T018 [US3] Add `removeByEvent` export function to `backend/src/controllers/invitationsController.ts`: verify event belongs to wedding → `Invitation.destroy({ where: { eventId } })` → 204; event-not-found → 404
- [X] T019 [US3] Add route `router.delete('/:eventId/invitations', invitationsController.removeByEvent)` to `backend/src/routes/events.ts`
- [X] T020 [US3] Add "Remove all guests" button to `frontend/src/pages/EventsPage.tsx`: in `.event-column-actions` header div per event, visible only when `ev.invitations.length > 0`, calls `window.confirm()`, then `api.delete(/api/weddings/:weddingId/events/:eventId/invitations)`, then `load()`

**Checkpoint**: User Story 3 complete. All integration and contract tests for US3 must pass.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verify no regressions and validate all quickstart scenarios.

- [X] T021 Run full backend test suite and confirm all tests pass: `cd backend && npm test`
- [ ] T022 [P] Manual validation: complete quickstart.md Scenarios 1–4 in the running app to verify all three user stories work end-to-end
- [ ] T023 [P] Manual validation: complete quickstart.md Scenario 5 (cross-wedding auth) to confirm 404 response

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Skipped
- **Phase 3 (US1)**: Depends on Phase 1 baseline — can start as soon as T001–T002 pass
- **Phase 4 (US2)**: Depends on Phase 3 completion (shares `invitations.test.ts` and `invitationsController.ts`)
- **Phase 5 (US3)**: Depends on Phase 4 completion (same files)
- **Phase 6 (Polish)**: Depends on all user story phases

### User Story Dependencies

- **US1**: Independent — frontend-only addition; backend already complete
- **US2**: Depends on US1 being complete (shares controller and test files — sequential to avoid edit conflicts)
- **US3**: Depends on US2 being complete (same reason)

### Within Each User Story

- Tests MUST be written first and MUST fail before implementation
- Backend endpoint implemented and verified with contract tests before frontend UI is added
- UI implementation after the API it calls is confirmed working

### Parallel Opportunities

- T003 and T004 (both in `invitations.test.ts`) can be written in the same edit pass
- T009 and T010 within US2 are parallelizable (different files)
- T016 and T017 within US3 are parallelizable (different files)
- T022 and T023 (both manual validations) can be done concurrently

---

## Parallel Example: User Story 2

```bash
# Write all US2 contract tests together (T007–T009 in one file edit):
Edit backend/tests/contract/invitations.test.ts

# Write US2 integration test separately in parallel:
Create backend/tests/integration/invitation-delete.test.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup verification (T001–T002)
2. Complete Phase 3: US1 (T003–T006)
3. **STOP and VALIDATE**: Delete button works, contract tests pass, guest persists after delete
4. Shippable — users can now remove individual assignments

### Incremental Delivery

1. Phase 1 + Phase 3 (US1) → MVP shipped: single invitation delete working
2. Phase 4 (US2) → "Remove from all events" added
3. Phase 5 (US3) → "Remove all guests from event" added
4. Each phase adds value without breaking previous

---

## Notes

- `removeByGuest` and `removeByEvent` live in `invitationsController.ts`, not in the guests/events controllers, because they operate on the Invitation model
- The guests router (`/api/weddings/:weddingId/guests`) already has `mergeParams: true`, so `/:guestId/invitations` will have access to `weddingId`; same for events router
- Do NOT import Invitation directly into guests.ts route file — keep all invitation logic in `invitationsController.ts`
- Confirmation dialogs use `window.confirm()` consistent with existing delete patterns in the codebase (`handleDelete` in GuestsPage, `handleDeleteEvent` in EventsPage)
