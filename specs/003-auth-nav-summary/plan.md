# Implementation Plan: Auth Session Management, Dashboard Navigation & Wedding Summary

**Branch**: `003-auth-nav-summary` | **Date**: 2026-06-24 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/003-auth-nav-summary/spec.md`

---

## Summary

Four improvements to the Eternal Events application:

1. **US1 — Idle session management (P1)**: Frontend idle timer logs users out after 5 minutes of inactivity; 401 responses on any API call trigger a graceful redirect to home. Backend unchanged.
2. **US2 — Wedding summary page (P2)**: New `GET /api/weddings/:weddingId/summary` endpoint + new `WeddingSummaryPage.tsx` at `/weddings/:id/summary`.
3. **US3 — Dashboard event navigation (P3)**: `Dashboard.tsx` event cards become clickable `<Link>` elements to the Events page.
4. **US4 — Auth form polish (P4)**: CSS-only fix — add `.auth-form label` rule to stack labels above inputs.

No database migrations. No new dependencies.

---

## Technical Context

**Language/Version**: Node.js 20 LTS (backend) · React 18 (frontend) · TypeScript 5

**Primary Dependencies**: (same as features 001/002 — no new dependencies)
- Backend: Express 4, Sequelize 6, pg, jsonwebtoken, bcryptjs, express-validator
- Frontend: React 18, Vite, React Router v6, TypeScript 5

**Storage**: PostgreSQL — no schema changes

**Testing**: Jest + Supertest for new summary contract and integration tests

**Target Platform**: A2 Hosting shared plan

**Project Type**: Web application — REST API backend + React SPA frontend

**Performance Goals**: Summary page loads all data for a typical wedding (10 events, 100 guests) in under 5 seconds (SC-006)

**Constraints**: Shared hosting — no background workers; idle detection is frontend-only to avoid adding server-side session state

**Scale/Scope**: Same as feature 001

---

## Constitution Check

| Principle | Gate | Status | Notes |
|-----------|------|--------|-------|
| **I. Test-First** | Contract and integration tests written before summary endpoint implementation | ✅ PASS | Summary endpoint covered by new contract + integration tests; idle hook tested via manual quickstart scenarios |
| **II. Separation of Concerns** | Idle detection in a dedicated hook; summary data aggregated in a controller; frontend summary page is read-only display | ✅ PASS | No business logic in frontend components; idle hook is pure UI concern |
| **III. API Contract Integrity** | `GET /api/weddings/:weddingId/summary` defined in `contracts/summary.md` before implementation | ✅ PASS | Contract defined in Phase 1 |
| **IV. Simplicity / YAGNI** | No server-side session table; no new dependencies; CSS-only form fix; link-wrap for navigation | ✅ PASS | Each story uses the simplest available mechanism |
| **V. Security by Default** | 401 intercept prevents silent stale-token operation; idle logout reduces abandoned session exposure; summary endpoint requires wedding editor auth | ✅ PASS | Summary route secured with existing `authenticate` + `requireWeddingEditor()` middleware |

*Post-design re-check*: All principles confirmed. No violations introduced.

---

## Project Structure

### Documentation (this feature)

```text
specs/003-auth-nav-summary/
├── plan.md              # This file
├── research.md          # Findings on auth, form CSS, navigation, summary
├── data-model.md        # No schema changes — reference only
├── quickstart.md        # 6 manual + automated validation scenarios
├── contracts/
│   └── summary.md       # GET /api/weddings/:weddingId/summary contract
├── checklists/
│   └── requirements.md  # Spec quality checklist (all passed)
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Source Code (affected files only)

```text
backend/
├── src/
│   ├── controllers/
│   │   └── weddingsController.ts        # Add summary() function
│   └── routes/
│       └── weddings.ts                  # Add GET /:weddingId/summary route
└── tests/
    ├── contract/
    │   └── weddings.test.ts             # Add summary contract test
    └── integration/
        └── summary.test.ts              # New: summary data correctness test

frontend/
└── src/
    ├── hooks/
    │   └── useIdleTimeout.ts            # New: idle timer hook
    ├── context/
    │   └── AuthContext.tsx              # Add auth:session-expired listener + idle hook mount
    ├── services/
    │   └── api.ts                       # Add 401 intercept with silent refresh + fallback
    ├── pages/
    │   └── WeddingSummaryPage.tsx       # New: summary page
    ├── components/
    │   └── wedding/
    │       └── Dashboard.tsx            # Add weddingId prop, wrap cards in Link
    ├── main.tsx                         # Add /summary route in ProtectedRoute
    └── styles.css                       # .auth-form label rules + summary page styles
```

---

## Implementation Notes

### US1 — Idle session management

**`useIdleTimeout.ts`** — new custom hook:
- Events to track: `click`, `keydown`, `mousemove`, `touchstart`, `scroll` (all passive)
- Idle threshold constant: `IDLE_TIMEOUT_MS = 5 * 60 * 1000`
- On timeout: call `logout()` from `useAuth()`, then `navigate('/')`
- Only runs when `user` is non-null
- Cleanup: removes all listeners and clears timeout on unmount

**`api.ts`** — 401 intercept:
- On 401: attempt `POST /api/auth/refresh` (one retry)
- If refresh succeeds: re-issue the original request
- If refresh fails: dispatch `window.dispatchEvent(new CustomEvent('auth:session-expired'))` and throw

**`AuthContext.tsx`** — additions:
- `useEffect` listening for `auth:session-expired` custom event: clears user, navigates to `/`
- Import and mount `useIdleTimeout` inside `AuthProvider` (only active when `user` is non-null)

### US2 — Wedding summary endpoint

**`weddingsController.ts` — `summary()` function**:
1. Verify wedding membership (same pattern as `getOne`)
2. Fetch all events for the wedding, ordered by `eventDatetime` ASC
3. For each event: count invitations by status; fetch notes where `notableType='event'`
4. Fetch all guests for the wedding, ordered by `name` ASC (no pagination — full set)
5. For each guest: attach their invitations with event names; fetch notes where `notableType='guest'`
6. Fetch notes where `notableType='wedding'` and `notableId=weddingId`
7. Return the assembled object per `contracts/summary.md`

**`weddings.ts` route**: Add `router.get('/:weddingId/summary', weddingsController.summary)` (auth middleware is applied globally to this router)

**`WeddingSummaryPage.tsx`**: New page, route `/weddings/:weddingId/summary`, single API call, read-only display. Sections: Events (with counts and notes), Guests (with invitation status list and notes), Wedding Notes.

**`main.tsx`**: Add `<Route path="/weddings/:weddingId/summary" element={<WeddingSummaryPage />} />` inside ProtectedRoute layout.

**`WeddingDashboardPage.tsx`**: Add `<Link to={/weddings/${weddingId}/summary} className="btn-nav">Summary</Link>` in the `wedding-nav` section.

**`types.ts`**: Add `WeddingSummary`, `SummaryEvent`, `SummaryGuest` TypeScript interfaces.

### US3 — Dashboard event navigation

**`Dashboard.tsx`**:
- Add `weddingId: string` to Props interface
- Import `Link` from `react-router-dom`
- Change `<div className="dashboard-event-card">` → `<Link to={/weddings/${weddingId}/events} className="dashboard-event-card">`

**`WeddingDashboardPage.tsx`**: Pass `weddingId={weddingId!}` to `<Dashboard>`.

**`styles.css`**: Add `.dashboard-event-card { cursor: pointer; }` + hover state to the existing dashboard CSS block.

### US4 — Auth form CSS

**`styles.css`** — add to the Auth pages section:
```
.auth-form label { display: flex; flex-direction: column; gap: 6px; font-weight: 500; margin-bottom: 12px; }
.auth-form h2 { margin-bottom: 20px; }
.auth-form button[type="submit"] { width: 100%; margin-top: 8px; }
```

---

## Complexity Tracking

No constitution violations. No complexity exceptions required.
