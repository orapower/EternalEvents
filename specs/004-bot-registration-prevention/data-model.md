# Data Model: Bot Registration Prevention

**Date**: 2026-06-24 | **Plan**: [plan.md](plan.md)

---

## Schema Changes

**None.** This feature requires no database migrations and no changes to any existing model.

The Cloudflare Turnstile challenge token is ephemeral — it is verified once during the registration request and then discarded. It is never stored in the database.

---

## Affected Existing Entities (reference)

### User (existing — no changes)

Registration creates a `User` record only after the captcha token is verified successfully. The `User` model itself is unchanged.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Unchanged |
| name | VARCHAR(255) | Unchanged |
| email | VARCHAR(255) | Unchanged |
| passwordHash | TEXT | Unchanged |
| role | ENUM | Unchanged |

---

## New Runtime Artefacts (not persisted)

### CaptchaToken (ephemeral, never stored)

| Field | Source | Description |
|-------|--------|-------------|
| captchaToken | Client request body | One-time token issued by Turnstile widget after challenge pass |
| success | Cloudflare siteverify response | Whether the token is valid |
| hostname | Cloudflare siteverify response | Domain that issued the token (sanity check) |

The token is consumed in the middleware layer and never reaches the controller or database layer.
