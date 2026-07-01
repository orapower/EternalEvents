# Quickstart: Bot Registration Prevention

**Date**: 2026-06-24 | **Plan**: [plan.md](plan.md) | **Contract**: [contracts/register.md](contracts/register.md)

---

## Prerequisites

- Backend running on `http://localhost:3001` (`cd backend && npm run dev`)
- Frontend running on `http://localhost:5173` (`cd frontend && npm run dev`)
- Backend `.env` contains `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` (Cloudflare test secret — always passes)
- Frontend `.env` contains `VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA` (Cloudflare test site key — always passes without showing a visible challenge)

---

## Scenario 1 — Legitimate user completes registration (US1)

**Goal**: Verify the Turnstile widget appears, passes automatically with the test key, and registration succeeds.

1. Navigate to `/register`
2. Observe the Turnstile widget appears in the form (small logo or "Verifying…" message)
3. Wait briefly for the test key to auto-pass
4. Fill in Name, Email, and Password fields
5. Click "Create Account"

**Expected outcome**:
- Account is created
- User is redirected to `/weddings` (or whatever the post-registration destination is)
- No "Please complete the security check" error appears

---

## Scenario 2 — Missing captcha token is rejected (US2)

**Goal**: Verify the backend rejects registration requests with no `captchaToken`.

```bash
curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Bot","email":"bot@spam.com","password":"password123"}' \
  | jq .
```

**Expected outcome**:
```json
{
  "error": {
    "code": "CAPTCHA_FAILED",
    "message": "Security check failed. Please try again."
  }
}
```
HTTP status: `400`. No account is created.

---

## Scenario 3 — Invalid/forged captcha token is rejected (US2)

**Goal**: Verify the backend rejects a plausible-but-invalid token.

```bash
curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Bot","email":"bot2@spam.com","password":"password123","captchaToken":"fake.token.here"}' \
  | jq .
```

**Expected outcome**:
```json
{
  "error": {
    "code": "CAPTCHA_FAILED",
    "message": "Security check failed. Please try again."
  }
}
```
HTTP status: `400`. No account is created.

*Note*: In test env the Cloudflare test secret key `1x0000000000000000000000000000000AA` returns `success: true` for **any** token value. Use a real secret key pointing at Cloudflare's live API to observe this rejection in isolation, or rely on the contract tests which mock the Cloudflare response.

---

## Scenario 4 — Captcha service unavailable fails closed (FR-006)

**Goal**: Verify registration is blocked when Cloudflare cannot be reached.

To test: temporarily set an invalid `TURNSTILE_SECRET_KEY` value (e.g., a real-looking key with an unreachable verification URL) or mock the HTTP call to throw a network error, then submit a registration with a `captchaToken`.

**Expected outcome**:
```json
{
  "error": {
    "code": "CAPTCHA_UNAVAILABLE",
    "message": "Security check temporarily unavailable. Please try again later."
  }
}
```
HTTP status: `503`. No account is created.

---

## Scenario 5 — Existing tests still pass

**Goal**: Verify no regressions in existing auth test suite after adding `captchaToken` requirement.

```bash
cd backend && npx jest tests/contract/auth.test.ts --runInBand
```

**Expected outcome**: All tests pass. The existing tests will need to include `captchaToken: '<test-sentinel>'` in their `POST /api/auth/register` payloads (part of the implementation task).

---

## Automated test commands

```bash
# Run all auth contract tests (includes new captcha tests)
cd backend && npx jest tests/contract/auth.test.ts --runInBand

# Run full suite to check for regressions
cd backend && npm test
```
