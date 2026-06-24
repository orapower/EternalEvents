# API Contract: Admin

**Resource**: `/api/admin` | [Overview](overview.md)

All endpoints in this group require `role === 'admin'`. A non-admin user receives **403** on all `/api/admin/*` routes regardless of other access rights.

---

## GET /api/admin/weddings

List all weddings in the system.

**Auth**: Admin

**Query params**:
- `page` (integer, default 1)
- `pageSize` (integer, default 50, max 200)

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Smith–Jones Wedding",
      "weddingDate": "2027-09-15",
      "guestCount": 120,
      "eventCount": 3,
      "editors": [
        { "id": "uuid", "name": "Jane Smith", "email": "jane@example.com", "isOwner": true }
      ],
      "createdAt": "2026-06-23T14:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 50,
    "total": 8,
    "totalPages": 1
  }
}
```

---

## GET /api/admin/weddings/:weddingId

Get any wedding by ID, regardless of user membership.

**Auth**: Admin

**Response 200**: Same shape as `GET /api/weddings/:weddingId` (full detail including editors).

---

All standard wedding sub-resources are accessible to admins via the regular endpoints (`/api/weddings/:id/events`, `/api/weddings/:id/guests`, etc.). The authorization middleware grants admin users wedding-editor level access to all weddings.

---

## GET /api/admin/users

List all registered users.

**Auth**: Admin

**Query params**:
- `page` (integer, default 1)
- `pageSize` (integer, default 50, max 200)

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "role": "editor",
      "weddingCount": 1,
      "createdAt": "2026-06-23T14:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 50,
    "total": 15,
    "totalPages": 1
  }
}
```

---

## PATCH /api/admin/users/:userId

Update a user's role or details.

**Auth**: Admin

**Request** (all fields optional):
```json
{
  "role": "admin",
  "name": "Jane A. Smith"
}
```

| Field | Type | Validation |
|-------|------|------------|
| role | string | One of: `editor`, `admin` |
| name | string | 1–255 characters |

**Response 200**:
```json
{
  "data": {
    "id": "uuid",
    "name": "Jane A. Smith",
    "email": "jane@example.com",
    "role": "admin",
    "createdAt": "2026-06-23T14:00:00.000Z",
    "updatedAt": "2026-06-23T15:00:00.000Z"
  }
}
```

**Response 400**: An admin cannot demote themselves (prevents accidental lockout).
