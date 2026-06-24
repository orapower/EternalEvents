# API Contract: Authentication

**Resource**: `/api/auth` | [Overview](overview.md)

---

## POST /api/auth/register

Create a new user account.

**Auth**: Public

**Request**:
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "securepassword123"
}
```

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| name | string | yes | 1–255 characters |
| email | string | yes | Valid email format; stored lowercase |
| password | string | yes | Minimum 8 characters |

**Response 201**:
```json
{
  "data": {
    "id": "uuid",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "editor",
    "createdAt": "2026-06-23T14:00:00.000Z"
  }
}
```

Sets `httpOnly` cookie `token` containing a JWT (expires 15 min) and `httpOnly` cookie `refreshToken` (expires 7 days).

**Response 409**: Email already registered.

---

## POST /api/auth/login

Authenticate an existing user.

**Auth**: Public

**Request**:
```json
{
  "email": "jane@example.com",
  "password": "securepassword123"
}
```

**Response 200**:
```json
{
  "data": {
    "id": "uuid",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "editor"
  }
}
```

Sets `token` and `refreshToken` cookies.

**Response 401**: Invalid credentials. (Do NOT distinguish between "email not found" and "wrong password".)

---

## POST /api/auth/logout

Invalidate the current session.

**Auth**: Authenticated

**Request**: No body.

**Response 204**: Clears `token` and `refreshToken` cookies.

---

## POST /api/auth/refresh

Exchange a valid refresh token for a new access token.

**Auth**: Public (uses `refreshToken` cookie)

**Request**: No body.

**Response 200**:
```json
{
  "data": { "ok": true }
}
```

Sets a new `token` cookie.

**Response 401**: Refresh token missing, expired, or invalid.

---

## GET /api/auth/me

Return the currently authenticated user.

**Auth**: Authenticated

**Response 200**:
```json
{
  "data": {
    "id": "uuid",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "editor",
    "createdAt": "2026-06-23T14:00:00.000Z"
  }
}
```

**Response 401**: No valid session.
