# API Contract: Invitation Deletion Endpoints

**Resource**: `/api/weddings/:weddingId/invitations` (and sub-resources) | [Overview](../../001-eternal-events/contracts/overview.md)

This document covers the three deletion endpoints introduced or confirmed by the invitation-delete feature.

---

## DELETE /api/weddings/:weddingId/invitations/:invitationId *(already implemented)*

Remove a single guest from a single event. The guest and event records are not affected.

**Auth**: Authenticated + wedding editor

**Path params**:
| Param | Type | Description |
|-------|------|-------------|
| weddingId | UUID | The wedding that owns this invitation |
| invitationId | UUID | The invitation to delete |

**Response 204**: No content. Invitation is permanently removed.

**Response 404**: Invitation not found, or it does not belong to the given wedding.

---

## DELETE /api/weddings/:weddingId/guests/:guestId/invitations *(new — US2)*

Remove a guest from all events they are assigned to within this wedding. The guest record is not deleted.

**Auth**: Authenticated + wedding editor

**Path params**:
| Param | Type | Description |
|-------|------|-------------|
| weddingId | UUID | The wedding context |
| guestId | UUID | The guest whose invitations to remove |

**Response 204**: No content. All invitations for this guest within this wedding are permanently removed. If the guest had no invitations, this is a no-op and still returns 204.

**Response 404**: Guest not found, or does not belong to the given wedding.

---

## DELETE /api/weddings/:weddingId/events/:eventId/invitations *(new — US3)*

Remove all guests from a single event within this wedding. The event record is not deleted.

**Auth**: Authenticated + wedding editor

**Path params**:
| Param | Type | Description |
|-------|------|-------------|
| weddingId | UUID | The wedding context |
| eventId | UUID | The event whose invitations to remove |

**Response 204**: No content. All invitations for this event within this wedding are permanently removed. If the event had no assigned guests, this is a no-op and still returns 204.

**Response 404**: Event not found, or does not belong to the given wedding.

---

## Authorization Pattern

All three endpoints verify ownership by checking that the guest or event belongs to the requesting user's wedding before performing any deletions. Attempts to delete invitations from another user's wedding return 404 (not 403) to avoid leaking resource existence.
