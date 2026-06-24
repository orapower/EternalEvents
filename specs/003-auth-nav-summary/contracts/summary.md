# API Contract: Wedding Summary

**Resource**: `/api/weddings/:weddingId/summary` | [Overview](../../001-eternal-events/contracts/overview.md)

---

## GET /api/weddings/:weddingId/summary

Return a full read-only summary of a wedding: all events with RSVP counts and notes, all guests with per-event invitation statuses and notes, and all wedding-level notes.

**Auth**: Authenticated + wedding editor

**Path params**:
| Param | Type | Description |
|-------|------|-------------|
| weddingId | UUID | The wedding to summarize |

**Response 200**:
```json
{
  "data": {
    "events": [
      {
        "id": "uuid",
        "name": "Ceremony",
        "eventDatetime": "2027-09-15T15:00:00.000Z",
        "location": "St. Patrick's Cathedral",
        "counts": {
          "total": 42,
          "newlyAdded": 5,
          "invited": 10,
          "accepted": 25,
          "declined": 2
        },
        "notes": [
          {
            "id": "uuid",
            "body": "<tiptap json>",
            "createdAt": "2026-06-24T10:00:00.000Z"
          }
        ]
      }
    ],
    "guests": [
      {
        "id": "uuid",
        "name": "Alice Johnson",
        "invitedBy": "bride",
        "contactEmail": "alice@example.com",
        "invitations": [
          {
            "invitationId": "uuid",
            "eventId": "uuid",
            "eventName": "Ceremony",
            "status": "accepted"
          }
        ],
        "notes": [
          {
            "id": "uuid",
            "body": "<tiptap json>",
            "createdAt": "2026-06-24T10:00:00.000Z"
          }
        ]
      }
    ],
    "weddingNotes": [
      {
        "id": "uuid",
        "body": "<tiptap json>",
        "createdAt": "2026-06-24T10:00:00.000Z"
      }
    ]
  }
}
```

**Response 404**: Wedding not found or caller does not have access.

**Notes**:
- Events are ordered by `eventDatetime` ascending.
- Guests are ordered by `name` ascending.
- Notes within each section are ordered by `createdAt` ascending.
- All four RSVP status counts are always present even when zero.
- This endpoint is read-only; no mutations are accepted.
