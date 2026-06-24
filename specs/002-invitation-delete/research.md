# Research: Invitation Delete

**Date**: 2026-06-24 | **Plan**: [plan.md](plan.md)

---

## Finding 1 — Single-deletion backend already exists

**Decision**: No new backend code is needed for US1 (single invitation delete).

**Rationale**: `DELETE /api/weddings/:weddingId/invitations/:invitationId` is fully implemented in `backend/src/controllers/invitationsController.ts` (`remove` function, line 81–98) and wired in `backend/src/routes/invitations.ts` (line 41). The route is secured with `authenticate` + `requireWeddingEditor()`. Authorization is enforced by fetching all guestIds for the wedding and checking the invitation's `guestId` is in that set, preventing cross-wedding access.

**Impact on plan**: US1 is backend-complete. Only frontend work remains: adding a delete button to `EventGuestList.tsx`.

---

## Finding 2 — Note cascade concern is moot for this feature

**Decision**: No cascade-delete logic needs to be added to the invitation `remove` function.

**Rationale**: The `Note` model's `notableType` column is defined as `ENUM('wedding', 'event', 'guest')` (see `backend/src/db/models/Note.ts`, line 46). Notes are never attached to invitations; they attach only to guests, events, or weddings. Therefore spec FR-003 ("cascade-delete invitation notes") is satisfied by the existing design — there is no orphaned note data possible.

**Impact on plan**: No migration needed. No changes to the Note model or notes controller.

---

## Finding 3 — Bulk delete endpoints do not exist

**Decision**: Two new bulk-delete endpoints must be added to `invitationsController.ts` and the invitations router for US2 and US3.

| Story | Endpoint | Effect |
|-------|----------|--------|
| US2 | `DELETE /api/weddings/:weddingId/guests/:guestId/invitations` | Destroys all invitations for one guest across all events in the wedding |
| US3 | `DELETE /api/weddings/:weddingId/events/:eventId/invitations` | Destroys all invitations for one event across all guests in the wedding |

Both endpoints follow the same authorization pattern already used in the `remove` function: verify the resource (guest or event) belongs to the wedding before acting.

The bulk endpoints return `204 No Content` on success (including when there are zero invitations to delete — this is a no-op, not an error, per spec US2 acceptance scenario 2 and US3 acceptance scenario 2).

**Alternatives considered**: Using `DELETE /api/weddings/:weddingId/invitations` with query params (`?guestId=`, `?eventId=`). Rejected because explicit sub-resource paths (`/guests/:id/invitations`, `/events/:id/invitations`) are more RESTful and make authorization scope clearer.

---

## Finding 4 — Route mounting path discrepancy in original contract

**Decision**: The correct URL prefix for all invitation endpoints is `/api/weddings/:weddingId/invitations`, not the bare `/api/invitations` prefix that appears in `specs/001-eternal-events/contracts/invitations.md`.

**Rationale**: `backend/src/app.ts` line 41 mounts the invitation router at `/api/weddings/:weddingId/invitations`. The original contract document has a documentation error in the heading; the actual implementation and all frontend calls use the correct path. This plan uses the correct path everywhere.

---

## Finding 5 — Frontend UI missing delete actions

**Decision**: All three invite-removal UX interactions are absent from the current frontend.

| Location | Missing action | Story |
|----------|----------------|-------|
| `EventGuestList.tsx` | Delete button per invitation row | US1 |
| `GuestRow.tsx` | "Remove from all events" button | US2 |
| `EventsPage.tsx` event column header | "Remove all guests" button | US3 |

`EventGuestList.tsx` already receives `weddingId` and `invitations` props, and has an `onStatusChange` callback. A parallel `onInvitationDeleted` callback (or the same `onStatusChange` after rename) can trigger a reload after deletion. The simplest approach is to reuse the existing `onStatusChange` reload callback and add a `handleDelete` inside `EventGuestList`.
