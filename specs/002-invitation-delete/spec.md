# Feature Specification: Invitation Delete

**Feature Branch**: `002-invitation-delete`

**Created**: 2026-06-24

**Status**: Draft

**Input**: User description: "I want a new feature where invitations can be deleted - not just a status change but actual deletion."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Delete a Single Invitation (Priority: P1)

A user views the guests assigned to an event and removes one of those assignments by deleting the invitation record. After deletion, the guest no longer appears in the event's guest list and the guest record itself remains intact.

**Why this priority**: This is the core ask. Every other story depends on being able to perform the deletion. Without it the feature does not exist.

**Independent Test**: Navigate to the Events page, expand an event's guest list, click Delete next to a guest name, confirm, and verify the guest is removed from that event's list but still exists in the Guests page.

**Acceptance Scenarios**:

1. **Given** a guest is assigned to an event, **When** the user clicks the delete action on that invitation and confirms, **Then** the invitation is permanently removed, the guest no longer appears in that event's guest list, and the guest record still exists elsewhere in the system.
2. **Given** a guest is assigned to an event, **When** the user clicks the delete action but then cancels the confirmation, **Then** no data is changed and the guest remains assigned to the event.
3. **Given** a guest is assigned to an event, **When** the deletion succeeds, **Then** the guest's status counts for that event (e.g. RSVP totals) are immediately updated to reflect the removal.

---

### User Story 2 - Delete All Invitations for a Guest from an Event in Bulk (Priority: P2)

A user removes a guest from all events they are assigned to via a single "Remove from all events" action on the Guests page. This is a convenience shortcut for when a guest can no longer attend at all.

**Why this priority**: A guest who cancels entirely would otherwise require navigating to every event individually. The bulk action saves time but is not required for the basic feature to function.

**Independent Test**: Assign a guest to three events, then trigger "Remove from all events" on that guest, and verify the guest's invitation list becomes empty while the guest record and all three events remain intact.

**Acceptance Scenarios**:

1. **Given** a guest is assigned to multiple events, **When** the user triggers "Remove from all events" on that guest and confirms, **Then** all of that guest's invitations are permanently deleted and the guest appears as unassigned everywhere.
2. **Given** a guest has no event assignments, **When** the "Remove from all events" action is triggered, **Then** the system handles it gracefully (no error, no-op confirmation).

---

### User Story 3 - Clear All Guests from a Single Event (Priority: P3)

An event organizer removes all guest assignments from an event at once, for example when an event is cancelled or fully restructured, without deleting the event itself.

**Why this priority**: Less common than per-invitation deletes but useful for bulk restructuring. Lower priority because P1 already enables manual one-by-one removal.

**Independent Test**: Add five guests to one event, trigger "Remove all guests" from that event's actions, confirm, and verify the event still exists but shows zero assigned guests while all five guests remain on the Guests page.

**Acceptance Scenarios**:

1. **Given** an event has multiple guests assigned, **When** the user triggers "Remove all guests" on that event and confirms, **Then** all invitations for that event are permanently deleted and the event shows an empty guest list.
2. **Given** an event has no assigned guests, **When** "Remove all guests" is triggered, **Then** the system responds gracefully (no error).

---

### Edge Cases

- What happens when an invitation is deleted but the guest has notes tied to that invitation? Notes linked to the invitation must be permanently deleted along with it (cascading delete).
- What happens when two users attempt to delete the same invitation simultaneously? The second delete should receive a graceful "not found" response rather than a server error.
- What happens if the network fails mid-delete? The UI should surface an error and leave the invitation unchanged; no partial state.
- What happens when a guest belongs to another user's wedding and a delete is attempted via the API? The system must reject the request with an authorization error.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST permanently remove an invitation record when the delete action is confirmed, with no ability to undo.
- **FR-002**: System MUST require explicit user confirmation before executing any invitation deletion (single or bulk).
- **FR-003**: System MUST delete all notes associated with a deleted invitation (cascade) so no orphaned note data remains.
- **FR-004**: System MUST allow only the owner of the wedding to delete invitations within that wedding.
- **FR-005**: System MUST return a clear success state after deletion so the UI can reflect the change without a full page reload.
- **FR-006**: System MUST handle concurrent deletes gracefully — a delete of an already-deleted invitation returns a "not found" response, not a server error.
- **FR-007**: System MUST preserve the guest record and the event record when an invitation is deleted; only the invitation (assignment) is removed.
- **FR-008**: System MUST support deleting all invitations for a specific guest across all events (bulk delete by guest).
- **FR-009**: System MUST support deleting all invitations for a specific event across all guests (bulk delete by event).
- **FR-010**: System MUST update RSVP and attendance counts visible to the user immediately after a deletion.

### Key Entities

- **Invitation**: Represents the assignment of one Guest to one Event within a Wedding. Deletion removes this record permanently. Has a status (e.g. pending, accepted, declined). May have associated Notes.
- **Guest**: Remains after invitation deletion. Unaffected except the invitation no longer links the guest to the event.
- **Event**: Remains after invitation deletion. Guest count and RSVP summaries reflect the removal.
- **Note (on Invitation)**: Cascade-deleted when the parent invitation is deleted.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can permanently delete a single guest-to-event assignment in under 5 seconds from the point of clicking the delete action to the UI confirming success.
- **SC-002**: After deletion, a page refresh produces no trace of the deleted invitation — the guest is not listed under the event and the event is not listed under the guest.
- **SC-003**: Bulk deletion of all invitations for a guest with 20 event assignments completes within 10 seconds.
- **SC-004**: Attempting to delete an invitation belonging to another user's wedding results in an authorization error 100% of the time.
- **SC-005**: Zero orphaned notes remain in the system after any invitation deletion.

## Assumptions

- Only authenticated users who own a wedding may delete its invitations; no shared-editing or delegate roles are in scope for this feature.
- "Delete" is permanent and immediate — no soft-delete, trash, or restore mechanism is introduced.
- Notes on guests and events are unaffected; only notes directly tied to the invitation being deleted are cascade-removed.
- Mobile responsiveness is expected to match the existing app baseline but no new mobile-specific UI is required.
- Bulk delete actions (US2, US3) are additive UX touches on top of the core single-delete (US1) and can be deferred if time is constrained.
