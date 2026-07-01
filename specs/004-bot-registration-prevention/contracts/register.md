# API Contract: Registration with CAPTCHA

**Resource**: `POST /api/auth/register` (modified) | [Overview](../../001-eternal-events/contracts/overview.md)

---

## POST /api/auth/register (modified)

Register a new user account. Requires a valid Cloudflare Turnstile challenge token in addition to the existing name/email/password fields.

**Auth**: None (public endpoint)

**Request body** (additions in bold):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | yes | Display name |
| email | string | yes | Email address |
| password | string | yes | Minimum 8 characters |
| **captchaToken** | **string** | **yes** | **Turnstile one-time token from the widget** |

**Example request**:
```json
{
  "name": "Alice Smith",
  "email": "alice@example.com",
  "password": "hunter2hunter",
  "captchaToken": "0.XXXXXXX..."
}
```

**Response 201** (unchanged — account created):
```json
{
  "data": {
    "id": "uuid",
    "name": "Alice Smith",
    "email": "alice@example.com",
    "role": "editor",
    "createdAt": "2026-06-24T10:00:00.000Z"
  }
}
```

**Response 400 — captcha missing or invalid**:
```json
{
  "error": {
    "code": "CAPTCHA_FAILED",
    "message": "Security check failed. Please try again."
  }
}
```

**Response 400 — validation error** (existing behaviour, unchanged):
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "...",
    "details": [{ "field": "email", "message": "Valid email is required" }]
  }
}
```

**Response 409 — email already registered** (existing behaviour, unchanged):
```json
{
  "error": {
    "code": "CONFLICT",
    "message": "Email already registered"
  }
}
```

**Response 503 — captcha service unavailable**:
```json
{
  "error": {
    "code": "CAPTCHA_UNAVAILABLE",
    "message": "Security check temporarily unavailable. Please try again later."
  }
}
```

**Notes**:
- The `captchaToken` field is validated **before** field validation and account creation. A missing or invalid token is rejected immediately without checking email/password.
- Tokens are single-use. A token consumed by a failed registration attempt (e.g., duplicate email) cannot be reused — the frontend widget auto-resets to issue a fresh token.
- In test environments, use Cloudflare's official test keys (`1x00000000000000000000AA` / `1x0000000000000000000000000000000AA`) so the live Cloudflare API is never called in tests.
