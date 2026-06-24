# API Contract: Guests

**Resource**: `/api/weddings/:weddingId/guests` | [Overview](overview.md)

All endpoints require the caller to be a wedding editor for the specified wedding.

---

## GET /api/weddings/:weddingId/guests

List all guests for the wedding with their event assignments and invitation statuses.

**Auth**: Wedding editor

**Query params**:
- `page` (integer, default 1)
- `pageSize` (integer, default 50, max 200)

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "weddingId": "uuid",
      "name": "Alice Johnson",
      "contactEmail": "alice@example.com",
      "contactPhone": null,
      "invitedBy": "bride",
      "invitations": [
        {
          "invitationId": "uuid",
          "event": { "id": "uuid", "name": "Ceremony", "eventDatetime": "2027-09-15T15:00:00.000Z" },
          "status": "accepted"
        },
        {
          "invitationId": "uuid",
          "event": { "id": "uuid", "name": "Reception", "eventDatetime": "2027-09-15T18:00:00.000Z" },
          "status": "accepted"
        }
      ],
      "createdAt": "2026-06-23T14:00:00.000Z",
      "updatedAt": "2026-06-23T14:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 50,
    "total": 120,
    "totalPages": 3
  }
}
```

Ordered by guest `name` ascending.

---

## POST /api/weddings/:weddingId/guests

Add a new guest to the wedding.

**Auth**: Wedding editor

**Request**:
```json
{
  "name": "Alice Johnson",
  "contactEmail": "alice@example.com",
  "contactPhone": "555-0100",
  "invitedBy": "bride"
}
```

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| name | string | yes | 1–255 characters |
| contactEmail | string | no | Valid email format if provided |
| contactPhone | string | no | Max 50 characters |
| invitedBy | string | yes | One of: `bride`, `groom` |

**Response 201**:
```json
{
  "data": {
    "id": "uuid",
    "weddingId": "uuid",
    "name": "Alice Johnson",
    "contactEmail": "alice@example.com",
    "contactPhone": "555-0100",
    "invitedBy": "bride",
    "invitations": [],
    "createdAt": "2026-06-23T14:00:00.000Z",
    "updatedAt": "2026-06-23T14:00:00.000Z"
  }
}
```

---

## GET /api/weddings/:weddingId/guests/:guestId

Get a single guest with full invitation details.

**Auth**: Wedding editor

**Response 200**: Same shape as one item from `GET /api/weddings/:weddingId/guests`.

**Response 404**: Guest not found or does not belong to this wedding.

---

## PUT /api/weddings/:weddingId/guests/:guestId

Update a guest's details.

**Auth**: Wedding editor

**Request** (all fields optional):
```json
{
  "name": "Alice M. Johnson",
  "contactEmail": "alice.m@example.com",
  "contactPhone": null,
  "invitedBy": "groom"
}
```

Setting an optional field to `null` clears it. `invitedBy` is required if provided and must be `bride` or `groom`.

**Response 200**: Same shape as `GET /api/weddings/:weddingId/guests/:guestId`.

---

## DELETE /api/weddings/:weddingId/guests/:guestId

Remove a guest from the wedding. All their invitations are deleted (cascade).

**Auth**: Wedding editor

**Response 204**: No content.

**Response 404**: Guest not found or does not belong to this wedding.
