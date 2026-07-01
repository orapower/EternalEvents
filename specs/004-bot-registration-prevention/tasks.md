# Tasks: Bot Registration Prevention

**Input**: Design documents from `specs/004-bot-registration-prevention/`

**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/register.md ✅ quickstart.md ✅

**Tests**: Included per Constitution Principle I (TDD mandatory). Contract tests written and observed to fail before middleware implementation.

**Organization**: Backend gate (US2) is implemented first because the frontend widget (US1) depends on a live endpoint to validate against.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- Exact file paths included in every description

---

## Phase 1: Setup

**Purpose**: Install frontend dependency and wire environment variables so the test key bypass is available before tests are written.

- [X] T001 Install `@marsidev/react-turnstile` package in `frontend/package.json` (`cd frontend && npm install @marsidev/react-turnstile`)
- [X] T002 [P] Add `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` to `backend/.env` (Cloudflare test secret — always returns success)
- [X] T003 [P] Add `VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA` to `frontend/.env` (Cloudflare test site key — auto-passes widget)

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Update existing register tests to include `captchaToken` so they survive the addition of the middleware gate without requiring a separate pass.

**⚠️ CRITICAL**: This must complete before any captcha middleware or route change, so that wiring in the middleware in Phase 3 does not break pre-existing tests.

- [X] T004 Add `captchaToken: 'test-token'` to every existing `POST /api/auth/register` request payload in `backend/tests/contract/auth.test.ts` — run suite and confirm all existing tests still pass (middleware absent, token is ignored for now)

**Checkpoint**: Existing auth tests still green — ready to add the gate.

---

## Phase 3: User Story 2 — Bot or Automated Script Is Blocked (Priority: P1)

**Goal**: Backend rejects any registration request that lacks a valid Cloudflare Turnstile token. Requests without a token receive `400 CAPTCHA_FAILED`.

**Independent Test**: `curl -X POST http://localhost:3001/api/auth/register -H "Content-Type: application/json" -d '{"name":"Bot","email":"bot@spam.com","password":"password123"}' | jq .` — must return HTTP 400 with `CAPTCHA_FAILED`.

### TDD — Write Tests First (observe FAIL before implementing)

- [X] T005 [US2] Write contract test: `POST /api/auth/register` without `captchaToken` field → HTTP 400 `CAPTCHA_FAILED` in `backend/tests/contract/auth.test.ts` — run and observe **RED**

> **Note**: A test for invalid tokens (forged/expired) cannot be written against the Cloudflare test secret because that secret accepts any token value. This case is validated manually via quickstart.md Scenario 3. A test for the `503 CAPTCHA_UNAVAILABLE` path requires mocking `global.fetch` and is documented as a future addition; it is not a required task here.

### Implementation

- [X] T006 [US2] Implement `verifyCaptcha` middleware in `backend/src/middleware/captcha.ts` — reads `req.body.captchaToken`, POSTs to `https://challenges.cloudflare.com/turnstile/v0/siteverify`, returns `400 CAPTCHA_FAILED` if missing or `success: false`, returns `503 CAPTCHA_UNAVAILABLE` on network error, calls `next()` on success
- [X] T007 [US2] Wire `verifyCaptcha` as first middleware in `POST /register` chain in `backend/src/routes/auth.ts` — run `backend/tests/contract/auth.test.ts`, all tests including T005's new test must be **GREEN**

**Checkpoint**: Bot blocking is live. `POST /api/auth/register` without a token returns 400. Existing register tests still pass.

---

## Phase 4: User Story 1 — Human User Completes Registration (Priority: P1)

**Goal**: The registration form renders a Turnstile widget; the token it generates is forwarded to the backend on submit. A human who completes the challenge can register successfully.

**Independent Test**: Open `/register` in a browser, observe the Turnstile widget auto-passes (test key), fill the form, submit — account is created and user is redirected.

> **Note**: No additional automated tests are added for Phase 4. The backend success path (valid token → 201) is already covered by the updated existing register tests from T004. The frontend registration flow is validated manually per quickstart.md Scenario 1.

### Implementation

- [X] T008 [P] [US1] Update `register()` function signature in `frontend/src/context/AuthContext.tsx` to accept `captchaToken: string` as a fourth parameter and include it in the `POST /api/auth/register` body
- [X] T009 [US1] Add Turnstile widget and captchaToken state to `frontend/src/components/auth/RegisterForm.tsx`: import `<Turnstile>` from `@marsidev/react-turnstile`, add `captchaToken` state, wire `onSuccess`/`onExpire`/`onError` callbacks, show inline error "Please complete the security check." on submit if no token, pass token as fourth arg to `register()`

**Checkpoint**: Full flow works end-to-end. Human registers successfully; backend accepts the Turnstile-issued token.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Harden documentation, confirm no regressions, and verify all manual scenarios.

- [X] T010 Document `TURNSTILE_SECRET_KEY` in `backend/.env.example` with a comment explaining the test value and where to get a production key
- [X] T011 Run full backend test suite to confirm no regressions: `cd backend && npm test`
- [ ] T012 Manual validation — run quickstart.md scenarios 1–5: legitimate registration, missing token curl rejection, invalid token curl rejection, note the 503 caveat, and re-run automated suite

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately; T002 and T003 can run in parallel
- **Foundational (Phase 2)**: Depends on Phase 1 completion — BLOCKS Phase 3
- **US2 Backend (Phase 3)**: Depends on Phase 2 — T005 must be RED before T006/T007
- **US1 Frontend (Phase 4)**: Depends on Phase 3 completion (live endpoint required); T008 and T009 can run in parallel once Phase 3 is done
- **Polish (Phase 5)**: Depends on Phases 3 + 4

### Within Phase 3

```
T005 (write test, observe RED) → T006 (implement middleware) → T007 (wire route, observe GREEN)
```

### Parallel Opportunities

- T002 and T003 (env vars) run in parallel
- T008 and T009 (AuthContext and RegisterForm) are in different files and can run in parallel once Phase 3 is complete

---

## Parallel Example: Phase 3 + Phase 4 Separation

```bash
# Phase 3 — backend tests must be RED before implementation:
backend/tests/contract/auth.test.ts → observe FAIL (T005)

# Phase 4 — once Phase 3 complete, frontend files can be touched in parallel:
frontend/src/context/AuthContext.tsx  (T008)
frontend/src/components/auth/RegisterForm.tsx  (T009)
```

---

## Implementation Strategy

### MVP (Phase 1 → 2 → 3 only)

The bot blocking gate is live after Phase 3 even without the frontend widget. Manually-submitted API requests are rejected. This is deployable as a partial protection while the UI is being built.

### Full Delivery (all phases)

1. Phase 1: Install dep + env vars
2. Phase 2: Update existing tests — confirm still green
3. Phase 3: Write missing-token test (RED) → implement middleware → wire route → GREEN
4. Phase 4: Update AuthContext → add Turnstile widget to RegisterForm
5. Phase 5: Env docs + full test run + manual quickstart validation

---

## Notes

- Cloudflare test keys (`1x00000000000000000000AA` / `1x0000000000000000000000000000000AA`) bypass live Cloudflare verification — no NODE_ENV branching needed in production code
- The `503 CAPTCHA_UNAVAILABLE` path and the "forged token" rejection path are not covered by automated tests; both are covered by quickstart.md manual scenarios
- Token is single-use per Cloudflare's siteverify API — replay attacks (US2 Scenario 3) are automatically blocked by Cloudflare's infrastructure without extra code
