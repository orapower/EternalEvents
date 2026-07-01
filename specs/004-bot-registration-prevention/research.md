# Research: Bot Registration Prevention

**Date**: 2026-06-24 | **Plan**: [plan.md](plan.md)

---

## Finding 1 — CAPTCHA provider: Cloudflare Turnstile chosen

**Decision**: Use Cloudflare Turnstile for bot-prevention challenge.

**Rationale**:
- Free with no usage limits for the typical traffic of a private wedding application.
- Privacy-first: does not set tracking cookies or fingerprint users for advertising. Complies with GDPR without a consent banner.
- User-friendly: challenge is invisible by default. A visible widget only appears when Turnstile detects suspicious signals; most real users see a single checkbox and pass immediately.
- Built-in accessibility: Turnstile provides an automatic audio challenge fallback for users who cannot complete visual challenges (FR-005).
- Server-side verification is a single POST to `https://challenges.cloudflare.com/turnstile/v0/siteverify` — no SDK, no extra service required on shared hosting.
- React integration: `@marsidev/react-turnstile` (MIT, actively maintained) provides a drop-in `<Turnstile>` component.

**Alternatives considered**:
- **hCaptcha**: Equally privacy-respecting, also free for low-volume use. Has `@hcaptcha/react-hcaptcha`. Rejected because Turnstile's UX (typically passes without any visible challenge) is better for legitimate users.
- **Google reCAPTCHA v3**: Invisible, score-based. Rejected — requires choosing a score threshold (ambiguous, tunable by attacker), feeds user data to Google, no clear accessibility path.
- **Google reCAPTCHA v2 (checkbox)**: Classic "I'm not a robot." Rejected — feeds Google, introduces friction for every user, not privacy-friendly.

---

## Finding 2 — Token flow and backend verification

**Decision**: Frontend renders `<Turnstile>` widget in `RegisterForm.tsx`. On success it calls a callback with a one-time token. The token is included as `captchaToken` in the JSON body of `POST /api/auth/register`. The backend verifies the token with Cloudflare before creating the account.

**Token lifecycle**:
1. Turnstile widget loads with the site key (`VITE_TURNSTILE_SITE_KEY`).
2. On challenge pass, the widget calls `onSuccess(token)` — token is stored in React state.
3. Submit is disabled until token is present.
4. `POST /api/auth/register` body: `{ name, email, password, captchaToken }`.
5. Backend middleware calls `https://challenges.cloudflare.com/turnstile/v0/siteverify` with `{ secret, response: captchaToken, remoteip }`.
6. Cloudflare returns `{ success: boolean, ... }`. Token is single-use — Cloudflare invalidates it after first verification.
7. If `success === false`, return 400 with `CAPTCHA_FAILED` error code. Account is not created.
8. If Cloudflare is unreachable, fail closed: return 503 with `CAPTCHA_UNAVAILABLE` (FR-006).

**New environment variables required**:
- `TURNSTILE_SECRET_KEY` — backend only (never exposed to client). Obtained from Cloudflare dashboard when registering a site.
- `VITE_TURNSTILE_SITE_KEY` — frontend only (safe to expose; enforces domain allowlist at Cloudflare). Set in `frontend/.env`.

---

## Finding 3 — Middleware placement

**Decision**: Add a `verifyCaptcha` middleware function in `backend/src/middleware/captcha.ts`, applied only to the `POST /api/auth/register` route. No other route is affected.

**Rationale**: Keeping it as a discrete middleware (rather than inlining in `authController.ts`) follows Separation of Concerns (Constitution Principle II) and makes the gate independently testable. The login route is explicitly out of scope (spec FR-007).

**Test approach** (Constitution Principle I — TDD):
- Contract test: `POST /api/auth/register` without `captchaToken` → 400 `CAPTCHA_FAILED`.
- Contract test: `POST /api/auth/register` with invalid token → 400 `CAPTCHA_FAILED`.
- Contract test: `POST /api/auth/register` with valid token → 201 (mocked Cloudflare call in test environment).
- The middleware will check `NODE_ENV === 'test'` or read a `TURNSTILE_SECRET_KEY=BYPASS` sentinel value to skip the live Cloudflare call in tests, allowing existing register tests to pass after adding a dummy `captchaToken` to their payloads.

**Bypass sentinel**: Cloudflare provides official test keys for this exact purpose:
- Site key `1x00000000000000000000AA` always passes the widget challenge (use in test/dev `.env`).
- Secret key `1x0000000000000000000000000000000AA` always returns `success: true` in siteverify (use in backend test `.env`).
- Using official test keys avoids conditional `NODE_ENV` branching in production code.

---

## Finding 4 — No database schema changes

**Decision**: No migrations required. The challenge token is ephemeral — verified once server-side and discarded. It is never persisted.

---

## Finding 5 — Submit button behaviour and UX

**Decision**: The "Create Account" submit button remains enabled at all times but validation runs before submission. If the user has not yet completed the Turnstile challenge, submitting shows an inline error "Please complete the security check." The Turnstile widget auto-resets after a token is consumed (used in a failed registration attempt) so the user can retry without refreshing.

**Rationale**: Disabling the button until the widget loads creates a confusing experience if the widget is slow to initialise. Inline validation on submit is consistent with the existing password-length check pattern in `RegisterForm.tsx`.
