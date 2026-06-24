# API Contracts: Overview

**Version**: 1.0.0 | **Date**: 2026-06-23 | **Plan**: [plan.md](../plan.md)

All contract tests in `backend/tests/contract/` MUST be written against these contracts before any endpoint is implemented (Constitution Principle III).

---

## Base URL

```
Development:  http://localhost:3001/api
Production:   https://<domain>/api
```

The frontend's `services/api.js` reads the base URL from the `VITE_API_BASE_URL` environment variable at build time.

---

## Authentication

All protected endpoints require a valid JWT in an `httpOnly` cookie named `token`.

The cookie is set by `POST /api/auth/login` and cleared by `POST /api/auth/logout`.

**Authorization levels**:
- **Public** — no authentication required
- **Authenticated** — valid JWT required
- **Wedding editor** — authenticated + user has a `wedding_users` record for the target wedding
- **Admin** — authenticated + `user.role === 'admin'`

---

## Request Format

All request bodies use `Content-Type: application/json`.

---

## Response Envelope

All responses use a consistent JSON envelope:

**Success (2xx)**:
```json
{
  "data": { ... }  // or an array
}
```

**Created (201)**:
```json
{
  "data": { ... }  // the created resource
}
```

**No content (204)**: empty body.

**Error (4xx / 5xx)**:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable summary",
    "details": [
      { "field": "email", "message": "Must be a valid email address" }
    ]
  }
}
```

`details` is omitted when not applicable (e.g., 401, 404, 500).

---

## Standard Error Codes

| HTTP | code | Meaning |
|------|------|---------|
| 400 | `VALIDATION_ERROR` | Input failed express-validator rules |
| 401 | `UNAUTHORIZED` | Missing or invalid JWT |
| 403 | `FORBIDDEN` | Authenticated but insufficient access |
| 404 | `NOT_FOUND` | Resource does not exist or is not visible to the caller |
| 409 | `CONFLICT` | Unique constraint violation (e.g., duplicate invitation) |
| 500 | `INTERNAL_ERROR` | Unhandled server error |

---

## Pagination

Collection endpoints that may return large result sets accept:

```
GET /api/...?page=1&pageSize=50
```

Response includes a `meta` block alongside `data`:
```json
{
  "data": [ ... ],
  "meta": {
    "page": 1,
    "pageSize": 50,
    "total": 234,
    "totalPages": 5
  }
}
```

Endpoints that never return large sets (e.g., `/api/weddings` for a typical user with 1–2 weddings) omit pagination.

---

## Resource ID Format

All IDs are UUIDs (lowercase, hyphenated: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`).

---

## Timestamps

All timestamps are returned in ISO 8601 UTC format: `2026-06-23T14:30:00.000Z`.
