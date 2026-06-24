# API Contract: Events

**Resource**: `/api/weddings/:weddingId/events` | [Overview](overview.md)

All endpoints require the caller to be a wedding editor for the specified wedding.

---

## GET /api/weddings/:weddingId/events

List all events for the wedding.

**Auth**: Wedding editor

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "weddingId": "uuid",
      "name": "Ceremony",
      "eventDatetime": "2027-09-15T15:00:00.000Z",
      "location": "St. Mary's Church",
      "guestCount": 80,
      "createdAt": "2026-06-23T14:00:00.000Z",
      "updatedAt": "2026-06-23T14:00:00.000Z"
    }
  ]
}
```

Ordered by `eventDatetime` ascending.

---

## POST /api/weddings/:weddingId/events

Create a new event within the wedding.

**Auth**: Wedding editor

**Request**:
```json
{
  "name": "Ceremony",
  "eventDatetime": "2027-09-15T15:00:00.000Z",
  "location": "St. Mary's Church"
}
```

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| name | string | yes | 1–255 characters |
| eventDatetime | string (ISO 8601) | yes | Valid datetime |
| location | string | yes | 1–500 characters |

**Response 201**:
```json
{
  "data": {
    "id": "uuid",
    "weddingId": "uuid",
    "name": "Ceremony",
    "eventDatetime": "2027-09-15T15:00:00.000Z",
    "location": "St. Mary's Church",
    "guestCount": 0,
    "createdAt": "2026-06-23T14:00:00.000Z",
    "updatedAt": "2026-06-23T14:00:00.000Z"
  }
}
```

---

## GET /api/weddings/:weddingId/events/:eventId

Get a single event with its full guest invitation list.

**Auth**: Wedding editor

**Response 200**:
```json
{
  "data": {
    "id": "uuid",
    "weddingId": "uuid",
    "name": "Ceremony",
    "eventDatetime": "2027-09-15T15:00:00.000Z",
    "location": "St. Mary's Church",
    "invitations": [
      {
        "invitationId": "uuid",
        "guest": { "id": "uuid", "name": "Alice Johnson" },
        "status": "accepted"
      }
    ],
    "createdAt": "2026-06-23T14:00:00.000Z",
    "updatedAt": "2026-06-23T14:00:00.000Z"
  }
}
```

**Response 404**: Event not found or does not belong to the wedding.

---

## PUT /api/weddings/:weddingId/events/:eventId

Update an event's details.

**Auth**: Wedding editor

**Request** (all fields optional):
```json
{
  "name": "Wedding Ceremony",
  "eventDatetime": "2027-09-15T16:00:00.000Z",
  "location": "St. Mary's Cathedral"
}
```

**Response 200**: Same shape as `GET /api/weddings/:weddingId/events/:eventId`.

---

## DELETE /api/weddings/:weddingId/events/:eventId

Delete an event and all its invitations (cascade).

**Auth**: Wedding editor

**Response 204**: No content.

**Response 404**: Event not found or does not belong to the wedding.
