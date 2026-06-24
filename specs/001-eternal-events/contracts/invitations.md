# API Contract: Invitations

**Resource**: `/api/invitations` | [Overview](overview.md)

Invitations are the join between a guest and an event. Authorization is verified by confirming both the guest and the event belong to a wedding the caller has editor access to.

---

## POST /api/invitations

Assign a guest to an event (creates an invitation with status `newly_added`).

**Auth**: Authenticated + wedding editor for the wedding that owns both the guest and the event

**Request**:
```json
{
  "guestId": "uuid",
  "eventId": "uuid"
}
```

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| guestId | UUID | yes | Must reference an existing guest |
| eventId | UUID | yes | Must reference an existing event |

Both guest and event must belong to the same wedding, and the caller must be an editor of that wedding.

**Response 201**:
```json
{
  "data": {
    "id": "uuid",
    "guestId": "uuid",
    "eventId": "uuid",
    "status": "newly_added",
    "guest": { "id": "uuid", "name": "Alice Johnson" },
    "event": { "id": "uuid", "name": "Ceremony", "eventDatetime": "2027-09-15T15:00:00.000Z" },
    "createdAt": "2026-06-23T14:00:00.000Z",
    "updatedAt": "2026-06-23T14:00:00.000Z"
  }
}
```

**Response 409**: Guest is already assigned to this event.

**Response 404**: Guest or event not found / not accessible.

---

## GET /api/invitations/:invitationId

Get a single invitation.

**Auth**: Authenticated + wedding editor

**Response 200**: Same shape as the `data` object in `POST /api/invitations`.

---

## PUT /api/invitations/:invitationId

Update the invitation status.

**Auth**: Authenticated + wedding editor

**Request**:
```json
{
  "status": "accepted"
}
```

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| status | string | yes | One of: `newly_added`, `invited`, `accepted`, `declined` |

**Response 200**: Same shape as `GET /api/invitations/:invitationId`.

**Response 400**: Invalid status value.

---

## DELETE /api/invitations/:invitationId

Remove a guest from an event (removes the invitation). The guest remains on the wedding's guest list.

**Auth**: Authenticated + wedding editor

**Response 204**: No content.

**Response 404**: Invitation not found or not accessible.

---

## GET /api/weddings/:weddingId/invitations

List all invitations for a wedding (all guests × all events for that wedding).

**Auth**: Wedding editor

**Query params**:
- `eventId` (UUID, optional) — filter to a specific event
- `guestId` (UUID, optional) — filter to a specific guest
- `status` (string, optional) — filter by status value

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "guestId": "uuid",
      "eventId": "uuid",
      "status": "accepted",
      "guest": { "id": "uuid", "name": "Alice Johnson" },
      "event": { "id": "uuid", "name": "Ceremony", "eventDatetime": "2027-09-15T15:00:00.000Z" },
      "createdAt": "2026-06-23T14:00:00.000Z",
      "updatedAt": "2026-06-23T14:00:00.000Z"
    }
  ]
}
```
