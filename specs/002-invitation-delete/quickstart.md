# Quickstart: Invitation Delete Validation

**Date**: 2026-06-24 | **Plan**: [plan.md](plan.md) | **Contracts**: [contracts/invitations-delete.md](contracts/invitations-delete.md)

---

## Prerequisites

- Backend running on `http://localhost:3001` (`cd backend && npm run dev`)
- Frontend running on `http://localhost:5173` (`cd frontend && npm run dev`)
- A registered user account with at least one wedding, one event, and two guests

---

## Scenario 1 — Delete a single invitation (US1)

**Goal**: Verify a guest can be removed from one event without affecting the guest record or other assignments.

1. Navigate to `/weddings/:id/events`
2. Assign Guest A to Event 1 via drag-and-drop (if not already assigned)
3. Assign Guest A to Event 2 via drag-and-drop
4. In Event 1's guest list, click **× Remove** next to Guest A's name
5. Confirm the dialog prompt

**Expected outcomes**:
- Guest A is no longer listed under Event 1
- Guest A remains listed under Event 2
- Navigating to the Guests page shows Guest A still exists
- A second page refresh produces no trace of Guest A under Event 1

**API verification** (curl/Postman):
```
DELETE http://localhost:3001/api/weddings/:weddingId/invitations/:invitationId
Cookie: token=<jwt>
→ 204 No Content
```

---

## Scenario 2 — Cancel delete confirmation (US1 negative)

1. In any event's guest list, click **× Remove** on an assigned guest
2. When the confirmation dialog appears, click **Cancel**

**Expected outcome**: The invitation is unchanged; the guest remains in the list.

---

## Scenario 3 — Remove guest from all events (US2)

**Goal**: Verify all of a guest's event assignments can be cleared in one action.

1. Navigate to `/weddings/:id/guests`
2. Ensure Guest B is assigned to at least two events (badge visible in guest row)
3. Click **Remove from all events** on Guest B's row
4. Confirm the dialog prompt

**Expected outcomes**:
- Guest B's event badges disappear from their row on the Guests page
- Navigating to the Events page shows Guest B absent from all event guest lists
- Guest B's row still appears on the Guests page

**API verification**:
```
DELETE http://localhost:3001/api/weddings/:weddingId/guests/:guestId/invitations
Cookie: token=<jwt>
→ 204 No Content
```

---

## Scenario 4 — Remove all guests from an event (US3)

**Goal**: Verify all assigned guests can be cleared from one event in one action.

1. Navigate to `/weddings/:id/events`
2. Find an event with multiple guests assigned
3. Click **Remove all guests** in the event column header
4. Confirm the dialog prompt

**Expected outcomes**:
- The event's guest list shows the "Drop guests here" empty state
- Navigating to the Guests page shows each guest still exists
- Each guest's event badges no longer reference the cleared event

**API verification**:
```
DELETE http://localhost:3001/api/weddings/:weddingId/events/:eventId/invitations
Cookie: token=<jwt>
→ 204 No Content
```

---

## Scenario 5 — Cross-wedding authorization (security)

**Goal**: Verify a user cannot delete invitations from another user's wedding.

1. Register a second user account and create a separate wedding with guests and events
2. Log in as the first user and attempt to DELETE an invitation that belongs to the second user's wedding

**Expected outcome**: `404 Not Found` — no indication the invitation exists.

---

## Automated test commands

```bash
# Run contract tests for invitations
cd backend && npx jest tests/contract/invitations.test.ts --runInBand

# Run integration test for invitation deletion
cd backend && npx jest tests/integration/invitation-delete.test.ts --runInBand
```
