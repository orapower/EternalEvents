# API Contract: Weddings

**Resource**: `/api/weddings` | [Overview](overview.md)

---

## GET /api/weddings

List all weddings the authenticated user has access to.

**Auth**: Authenticated

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Smith–Jones Wedding",
      "weddingDate": "2027-09-15",
      "description": "A garden ceremony followed by dinner reception.",
      "isOwner": true,
      "guestCount": 120,
      "eventCount": 3,
      "createdAt": "2026-06-23T14:00:00.000Z",
      "updatedAt": "2026-06-23T14:00:00.000Z"
    }
  ]
}
```

Returns empty array if user has no weddings.

---

## POST /api/weddings

Create a new wedding. The requesting user becomes the owner.

**Auth**: Authenticated

**Request**:
```json
{
  "name": "Smith–Jones Wedding",
  "weddingDate": "2027-09-15",
  "description": "A garden ceremony followed by dinner reception."
}
```

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| name | string | yes | 1–255 characters |
| weddingDate | string (ISO date) | yes | Valid date format `YYYY-MM-DD` |
| description | string | no | No length limit; `null` to clear |

**Response 201**:
```json
{
  "data": {
    "id": "uuid",
    "name": "Smith–Jones Wedding",
    "weddingDate": "2027-09-15",
    "description": "A garden ceremony followed by dinner reception.",
    "isOwner": true,
    "guestCount": 0,
    "eventCount": 0,
    "createdAt": "2026-06-23T14:00:00.000Z",
    "updatedAt": "2026-06-23T14:00:00.000Z"
  }
}
```

---

## GET /api/weddings/:weddingId

Get a single wedding by ID.

**Auth**: Wedding editor

**Response 200**:
```json
{
  "data": {
    "id": "uuid",
    "name": "Smith–Jones Wedding",
    "weddingDate": "2027-09-15",
    "description": "A garden ceremony followed by dinner reception.",
    "isOwner": true,
    "guestCount": 120,
    "eventCount": 3,
    "editors": [
      { "id": "uuid", "name": "Jane Smith", "email": "jane@example.com", "isOwner": true },
      { "id": "uuid", "name": "John Smith", "email": "john@example.com", "isOwner": false }
    ],
    "createdAt": "2026-06-23T14:00:00.000Z",
    "updatedAt": "2026-06-23T14:00:00.000Z"
  }
}
```

**Response 404**: Wedding not found or user lacks access.

---

## PUT /api/weddings/:weddingId

Update a wedding's details.

**Auth**: Wedding editor

**Request** (all fields optional; send only what changes):
```json
{
  "name": "Updated Wedding Name",
  "weddingDate": "2027-10-01",
  "description": "Updated description."
}
```

**Response 200**: Same shape as `GET /api/weddings/:weddingId`.

---

## DELETE /api/weddings/:weddingId

Delete a wedding and all its events, guests, invitations, and notes (cascade).

**Auth**: Wedding editor (owner only)

**Response 204**: No content.

**Response 403**: Only the wedding owner may delete.

---

## GET /api/weddings/:weddingId/dashboard

Return per-event guest status counts for the wedding dashboard.

**Auth**: Wedding editor

**Response 200**:
```json
{
  "data": {
    "weddingId": "uuid",
    "events": [
      {
        "id": "uuid",
        "name": "Ceremony",
        "eventDatetime": "2027-09-15T15:00:00.000Z",
        "location": "St. Mary's Church",
        "counts": {
          "total": 80,
          "newlyAdded": 5,
          "invited": 30,
          "accepted": 40,
          "declined": 5
        }
      }
    ]
  }
}
```

---

## GET /api/weddings/:weddingId/users

List all editors for a wedding.

**Auth**: Wedding editor

**Response 200**:
```json
{
  "data": [
    { "id": "uuid", "name": "Jane Smith", "email": "jane@example.com", "isOwner": true },
    { "id": "uuid", "name": "John Smith", "email": "john@example.com", "isOwner": false }
  ]
}
```

---

## POST /api/weddings/:weddingId/users

Add a collaborator to the wedding by email.

**Auth**: Wedding editor

**Request**:
```json
{
  "email": "john@example.com"
}
```

**Response 200**:
```json
{
  "data": { "id": "uuid", "name": "John Smith", "email": "john@example.com", "isOwner": false }
}
```

**Response 404**: No registered user found with that email address.

**Response 409**: User is already an editor of this wedding.

---

## DELETE /api/weddings/:weddingId/users/:userId

Remove a collaborator's access to the wedding.

**Auth**: Wedding editor (owner only; an owner cannot remove themselves if they are the only editor)

**Response 204**: No content.

**Response 400**: Cannot remove the sole editor of a wedding.

**Response 403**: Only the owner may remove editors.
