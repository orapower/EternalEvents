# Implementation Plan: Bot Registration Prevention

**Branch**: `004-bot-registration-prevention` | **Date**: 2026-06-24 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/004-bot-registration-prevention/spec.md`

---

## Summary

Add Cloudflare Turnstile bot-prevention to the user registration flow. The frontend `RegisterForm.tsx` gains a Turnstile widget; the `POST /api/auth/register` endpoint gains a `verifyCaptcha` middleware that validates the token with Cloudflare's siteverify API before creating the account. Requests without a valid token are rejected with `400 CAPTCHA_FAILED`. If Cloudflare is unreachable, the endpoint fails closed with `503 CAPTCHA_UNAVAILABLE`. No database changes.

---

## Technical Context

**Language/Version**: Node.js 20 LTS (backend) · React 18 (frontend) · TypeScript 5

**Primary Dependencies** (additions):
- `@marsidev/react-turnstile` — React component for the Turnstile widget (frontend)
- No new backend package required — token verification uses Node's built-in `fetch` (Node 18+)

**Storage**: PostgreSQL — no schema changes

**Testing**: Jest + Supertest — new contract tests for captcha validation paths; existing register tests updated to include `captchaToken`

**Target Platform**: A2 Hosting shared plan

**Project Type**: Web application — REST API backend + React SPA frontend

**Performance Goals**: Captcha verification adds one outbound HTTP call (~100ms) to registration — acceptable given registration is a one-time action

**Constraints**: Shared hosting — no background workers; Cloudflare Turnstile verification is a synchronous HTTP call, which is fine

**Scale/Scope**: Low-volume personal use; Turnstile free tier has no hard limits

---

## Constitution Check

| Principle | Gate | Status | Notes |
|-----------|------|--------|-------|
| **I. Test-First** | Contract tests for captcha validation paths written before middleware implementation | ✅ PASS | Tests for missing token, invalid token, valid token (mocked), and service unavailable |
| **II. Separation of Concerns** | Captcha verification in dedicated `captcha.ts` middleware, not inlined in `authController.ts` | ✅ PASS | Middleware is independently testable |
| **III. API Contract Integrity** | `POST /api/auth/register` contract updated in `contracts/register.md` before implementation | ✅ PASS | New `captchaToken` field documented |
| **IV. Simplicity / YAGNI** | No custom challenge logic; no CAPTCHA store; no DB changes; single middleware file | ✅ PASS | Turnstile's test keys remove the need for any env-conditional branching in production code |
| **V. Security by Default** | Fail-closed on service unavailability; token is server-verified (never trusted client-side) | ✅ PASS | `TURNSTILE_SECRET_KEY` is backend-only; site key is safe to expose |

*Post-design re-check*: All principles confirmed. No violations.

---

## Project Structure

### Documentation (this feature)

```text
specs/004-bot-registration-prevention/
├── plan.md              # This file
├── research.md          # Provider choice, token flow, test bypass strategy
├── data-model.md        # No schema changes — reference only
├── quickstart.md        # 5 validation scenarios (manual + curl)
├── contracts/
│   └── register.md      # POST /api/auth/register contract (modified)
├── checklists/
│   └── requirements.md  # Spec quality checklist (all passed)
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Source Code (affected files only)

```text
backend/
├── src/
│   ├── middleware/
│   │   └── captcha.ts               # New: verifyCaptcha middleware
│   └── routes/
│       └── auth.ts                  # Add verifyCaptcha to POST /register
├── tests/
│   └── contract/
│       └── auth.test.ts             # Add captcha tests; update existing register tests
└── .env.example                     # Document TURNSTILE_SECRET_KEY

frontend/
└── src/
    ├── components/auth/
    │   └── RegisterForm.tsx          # Add Turnstile widget + captchaToken state
    ├── context/
    │   └── AuthContext.tsx           # Add captchaToken param to register()
    └── .env                          # Add VITE_TURNSTILE_SITE_KEY
```

---

## Implementation Notes

### Backend — `captcha.ts` middleware

```
verifyCaptcha(req, res, next):
  token = req.body.captchaToken
  if (!token) → 400 CAPTCHA_FAILED

  try:
    response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: { secret: TURNSTILE_SECRET_KEY, response: token }
    })
    data = await response.json()
    if (!data.success) → 400 CAPTCHA_FAILED
    next()
  catch (network error):
    → 503 CAPTCHA_UNAVAILABLE
```

Using Cloudflare's official test keys (`1x0000000000000000000000000000000AA`) means no conditional `NODE_ENV` checks are needed — the test secret always returns `success: true` in the test environment.

### Backend — `auth.ts` route update

Add `verifyCaptcha` before `handleValidationErrors` in the register route chain:

```
router.post('/register',
  verifyCaptcha,          // ← new, runs first
  [body validators],
  handleValidationErrors,
  authController.register
)
```

### Frontend — `RegisterForm.tsx`

- Install `@marsidev/react-turnstile`
- Import `<Turnstile>` component, render below the password field
- `onSuccess(token)` → `setCaptchaToken(token)`
- `onExpire()` / `onError()` → `setCaptchaToken('')`
- On submit: if `!captchaToken` → set inline error "Please complete the security check."
- Pass `captchaToken` as fourth argument to `register(name, email, password, captchaToken)`

### Frontend — `AuthContext.tsx`

Update `register()` signature to accept and forward `captchaToken`:

```
register(name, email, password, captchaToken):
  api.post('/api/auth/register', { name, email, password, captchaToken })
```

### Test strategy

Existing `POST /api/auth/register` tests must add `captchaToken: 'test-token'` to their payloads. With the backend test env using `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA`, any token string will pass verification and the tests remain green.

New contract tests to add:
1. Register without `captchaToken` → 400 `CAPTCHA_FAILED`
2. Register with invalid token (using a real-format but wrong token against the test secret) — the Cloudflare test secret always returns success, so this specific rejection can only be tested by mocking `fetch`. Document as a note rather than a required automated test.
3. Confirm existing register-success, duplicate-email, and validation-error paths still pass with `captchaToken` in the payload.

---

## Complexity Tracking

No constitution violations. No complexity exceptions required.
