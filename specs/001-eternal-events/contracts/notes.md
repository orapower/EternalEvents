# API Contract: Notes

**Resource**: `/api/notes` | [Overview](overview.md)

Notes are polymorphic — they attach to any of: `wedding`, `event`, `guest`. Authorization is always verified against the parent wedding.

---

## GET /api/notes

Retrieve notes for a specific notable entity.

**Auth**: Authenticated + wedding editor (for the wedding that owns the notable)

**Query params** (all required):
- `notableType` — `wedding`, `event`, or `guest`
- `notableId` — UUID of the notable entity

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "notableType": "guest",
      "notableId": "uuid",
      "body": "{ ... }",
      "editedAt": null,
      "author": { "id": "uuid", "name": "Jane Smith" },
      "createdAt": "2026-06-23T14:00:00.000Z",
      "updatedAt": "2026-06-23T14:00:00.000Z"
    }
  ]
}
```

`body` is the Tiptap JSON document serialized as a string. The frontend deserializes it for rendering.

Ordered by `createdAt` descending (newest first — FR-021).

**Response 400**: Missing or invalid `notableType` / `notableId` query params.

---

## POST /api/notes

Create a new note on a notable entity.

**Auth**: Authenticated + wedding editor

**Request**:
```json
{
  "notableType": "guest",
  "notableId": "uuid",
  "body": "{ \"type\": \"doc\", \"content\": [ ... ] }"
}
```

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| notableType | string | yes | One of: `wedding`, `event`, `guest` |
| notableId | UUID | yes | Must reference an existing entity of the declared type accessible to the caller |
| body | string | yes | Non-empty; valid Tiptap JSON |

**Response 201**:
```json
{
  "data": {
    "id": "uuid",
    "notableType": "guest",
    "notableId": "uuid",
    "body": "{ ... }",
    "editedAt": null,
    "author": { "id": "uuid", "name": "Jane Smith" },
    "createdAt": "2026-06-23T14:00:00.000Z",
    "updatedAt": "2026-06-23T14:00:00.000Z"
  }
}
```

---

## PUT /api/notes/:noteId

Edit an existing note. Only the original author may edit.

**Auth**: Authenticated + original author

**Request**:
```json
{
  "body": "{ \"type\": \"doc\", \"content\": [ ... ] }"
}
```

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| body | string | yes | Non-empty; valid Tiptap JSON |

**Response 200**:
```json
{
  "data": {
    "id": "uuid",
    "notableType": "guest",
    "notableId": "uuid",
    "body": "{ ... }",
    "editedAt": "2026-06-23T15:30:00.000Z",
    "author": { "id": "uuid", "name": "Jane Smith" },
    "createdAt": "2026-06-23T14:00:00.000Z",
    "updatedAt": "2026-06-23T15:30:00.000Z"
  }
}
```

`editedAt` is set on the first edit and updated on each subsequent edit (FR-022).

**Response 403**: Caller is not the note's author.

---

## DELETE /api/notes/:noteId

Delete a note.

**Auth**: Authenticated + original author (or admin)

**Response 204**: No content.

**Response 403**: Caller is not the author and is not an admin.
