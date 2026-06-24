# Tasks: Auth Session Management, Dashboard Navigation & Wedding Summary

**Input**: Design documents from `specs/003-auth-nav-summary/`

**Prerequisites**: plan.md ✅ · spec.md ✅ · research.md ✅ · data-model.md ✅ · contracts/ ✅

**Tests**: Included (Constitution Principle I — TDD mandatory)

**Key context**: No database migrations. No new dependencies. US1 is frontend-only. US2 adds one backend endpoint + one frontend page. US3 and US4 are CSS/component changes only.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story (US1–US4)
- Tests MUST fail before implementation (red → green)

---

## Phase 1: Setup

**Purpose**: Verify baseline and shared type foundations.

- [X] T001 Confirm existing backend tests are green: `cd backend && npm test`
- [X] T002 Add `WeddingSummary`, `SummaryEvent`, `SummaryGuest` TypeScript interfaces to `frontend/src/types.ts` (needed by US2 frontend)

**Checkpoint**: Baseline confirmed, shared types defined.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The 401 silent-refresh mechanism (US1) depends on a verified `POST /api/auth/refresh` contract. Add that test before touching `api.ts`.

- [X] T003 Extend `backend/tests/contract/auth.test.ts`: add describe block `POST /api/auth/refresh` with tests: (a) valid refresh token returns 200 and sets new access token cookie; (b) missing or invalid refresh token returns 401

**Checkpoint**: Refresh contract verified green — safe to build 401 intercept against it.

---

## Phase 3: User Story 1 — Idle-Aware Session Management (Priority: P1) 🎯 MVP

**Goal**: Users stay logged in while active; after 5 minutes of inactivity they are redirected to the home page. A 401 response on any API call triggers a silent token refresh and, if that fails, a graceful redirect to home.

**Independent Test**: Log in, interact for 3 minutes, stop all input for 5 minutes, verify redirect to `/`. Then log back in and confirm it works.

### Tests for User Story 1

> **Write these tests FIRST. They must FAIL (or be unverifiable) before T005–T007 are implemented.**

- [X] T004 [US1] Extend `backend/tests/contract/auth.test.ts`: add test `POST /api/auth/refresh returns 401 when called with expired/invalid token` (validates failure path used by frontend intercept)

### Implementation for User Story 1

- [X] T005 [P] [US1] Create `frontend/src/hooks/useIdleTimeout.ts`: export `useIdleTimeout()` hook that sets a `IDLE_TIMEOUT_MS = 5 * 60 * 1000` timer reset by `click`, `keydown`, `mousemove`, `touchstart`, `scroll` (passive); on timeout calls `logout()` from `useAuth()` then `navigate('/')`; cleans up all listeners and timer on unmount
- [X] T006 [P] [US1] Update `frontend/src/services/api.ts`: in the `request` function, when response status is 401 attempt `POST /api/auth/refresh` once; if refresh returns 200 retry the original request; if refresh also fails dispatch `window.dispatchEvent(new CustomEvent('auth:session-expired'))` and throw the original error
- [X] T007 [US1] Update `frontend/src/context/AuthContext.tsx`: (a) add `useEffect` that listens for the `auth:session-expired` custom event, clears user state with `dispatch({ type: 'SET_USER', payload: null })`, and navigates to `/`; (b) call `useIdleTimeout()` inside `AuthProvider` conditionally when `state.user !== null` (import hook, guard with user check so hook is a no-op when logged out)

**Checkpoint**: US1 complete. Active users stay logged in; idle users are redirected after 5 min; 401 responses are handled gracefully.

---

## Phase 4: User Story 2 — Wedding Summary Page (Priority: P2)

**Goal**: A read-only summary page at `/weddings/:id/summary` shows all events with RSVP counts and notes, all guests with invitation statuses and notes, and wedding-level notes.

**Independent Test**: Navigate to `/weddings/:id/summary` on a wedding with 2 events, 3 guests, and notes in each category. Verify all data appears and RSVP totals match the Guests page.

### Tests for User Story 2

> **Write these tests FIRST. They must FAIL before T010–T011 are implemented.**

- [X] T008 [P] [US2] Extend `backend/tests/contract/weddings.test.ts`: add describe block `GET /api/weddings/:weddingId/summary` with tests: (a) returns 200 with correct shape (events, guests, weddingNotes arrays); (b) returns 404 for a non-member wedding
- [X] T009 [P] [US2] Create `backend/tests/integration/summary.test.ts`: test that summary counts, guest invitations, and notes are correct after seeding 2 events, 2 guests with mixed statuses, and notes on each entity type

### Implementation for User Story 2

- [X] T010 [US2] Add `summary()` export function to `backend/src/controllers/weddingsController.ts`: verify membership → fetch events ordered by `eventDatetime` with invitation counts and notes → fetch guests ordered by name with their invitations (joined to event names) and notes → fetch wedding-level notes → return assembled shape per `contracts/summary.md`
- [X] T011 [US2] Add route `router.get('/:weddingId/summary', weddingsController.summary)` to `backend/src/routes/weddings.ts` (auth middleware already applied to this router)
- [X] T012 [P] [US2] Create `frontend/src/pages/WeddingSummaryPage.tsx`: `useParams` for `weddingId`, single `api.get<WeddingSummary>` call, render three sections: (1) Events — each with name/date/location, RSVP count tiles, and notes list; (2) Guests — each with name, invitation list (event name + status badge per event), and notes; (3) Wedding Notes at bottom; show empty state per section when no data; read-only (no edit/delete buttons)
- [X] T013 [P] [US2] Add `<Route path="/weddings/:weddingId/summary" element={<WeddingSummaryPage />} />` inside the ProtectedRoute layout in `frontend/src/main.tsx`
- [X] T014 [P] [US2] Add `<Link to={/weddings/${weddingId}/summary} className="btn-nav">Summary</Link>` to the `.wedding-nav` section of `frontend/src/pages/WeddingDashboardPage.tsx`
- [X] T015 [US2] Add summary page CSS to `frontend/src/styles.css`: `.summary-section`, `.summary-event-card`, `.summary-guest-card`, `.summary-invitation-row`, `.summary-notes` — clean card layout, section headings, RSVP count tiles reusing `.count-tile` pattern

**Checkpoint**: US2 complete. Summary page loads, shows all data, all integration tests pass.

---

## Phase 5: User Story 3 — Dashboard Event Navigation (Priority: P3)

**Goal**: Every event card on the wedding dashboard is clickable and navigates to the Events page.

**Independent Test**: Click any event card on the dashboard, verify navigation to `/weddings/:id/events`, and verify hover cursor change on the card.

### Implementation for User Story 3

- [X] T016 [P] [US3] Update `frontend/src/components/wedding/Dashboard.tsx`: add `weddingId: string` to Props interface; import `Link` from `react-router-dom`; replace `<div className="dashboard-event-card">` with `<Link to={/weddings/${weddingId}/events} className="dashboard-event-card">`; add `style={{ textDecoration: 'none', color: 'inherit' }}` inline to preserve existing card styling
- [X] T017 [P] [US3] Pass `weddingId={weddingId!}` prop to `<Dashboard>` in `frontend/src/pages/WeddingDashboardPage.tsx`
- [X] T018 [P] [US3] Add hover CSS to `frontend/src/styles.css` in the dashboard section: `.dashboard-event-card { cursor: pointer; transition: box-shadow 0.15s; } .dashboard-event-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.12); }`

**Checkpoint**: US3 complete. Event cards navigate on click; hover state is visible.

---

## Phase 6: User Story 4 — Login and Registration Form Polish (Priority: P4)

**Goal**: Labels on the login and registration forms sit directly above their inputs with clear spacing.

**Independent Test**: Open `/login` and `/register` at 375px and 1280px widths; verify each label is visually paired with exactly one input and no label wraps away from its input.

### Implementation for User Story 4

- [X] T019 [US4] Add auth form CSS to `frontend/src/styles.css` in the Auth pages section: `.auth-form label { display: flex; flex-direction: column; gap: 6px; font-weight: 500; margin-bottom: 12px; }` `.auth-form h2 { margin-bottom: 20px; }` `.auth-form button[type="submit"] { width: 100%; margin-top: 8px; }` — these mirror the existing `.form label` rule; no HTML changes needed

**Checkpoint**: US4 complete. Form labels align with inputs on all viewport sizes.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T020 Run full backend test suite and confirm all tests pass: `cd backend && npm test`
- [X] T021 [P] Manual validation: complete quickstart.md Scenarios 1–3 (idle timeout, active user, 401 redirect)
- [X] T022 [P] Manual validation: complete quickstart.md Scenario 4 (form alignment at 375px and 1280px)
- [X] T023 [P] Manual validation: complete quickstart.md Scenario 5 (dashboard event card click and hover)
- [X] T024 [P] Manual validation: complete quickstart.md Scenario 6 (summary page full data check)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1
- **Phase 3 (US1)**: Depends on Phase 2 (T003 must pass before T006 uses the refresh endpoint)
- **Phase 4 (US2)**: Depends on Phase 1 (types in T002 needed by T012); independent of US1
- **Phase 5 (US3)**: Independent of all other stories — can start after Phase 1
- **Phase 6 (US4)**: Independent of all other stories — can start after Phase 1
- **Phase 7 (Polish)**: Depends on all user story phases

### User Story Dependencies

- **US1**: Depends on Phase 2 (refresh contract test T003 must pass before T006)
- **US2**: Depends on T002 (types). Independent of US1, US3, US4.
- **US3**: Fully independent after Phase 1
- **US4**: Fully independent after Phase 1 — single CSS file edit

### Within Each User Story

- For US1: T005 and T006 can run in parallel (different files); T007 depends on both completing
- For US2: T008 and T009 can run in parallel (different files); T010 depends on them; T012, T013, T014, T015 can all run in parallel after T011 is wired
- For US3: T016, T017, T018 can all run in parallel (different files)

---

## Parallel Example: User Story 2

```bash
# Write both US2 tests in parallel (different files):
Edit backend/tests/contract/weddings.test.ts   # T008
Create backend/tests/integration/summary.test.ts  # T009

# After tests fail (red), implement backend in sequence:
Edit backend/src/controllers/weddingsController.ts  # T010
Edit backend/src/routes/weddings.ts                 # T011

# Then write frontend in parallel (different files):
Create frontend/src/pages/WeddingSummaryPage.tsx  # T012
Edit frontend/src/main.tsx                        # T013
Edit frontend/src/pages/WeddingDashboardPage.tsx  # T014
Edit frontend/src/styles.css                      # T015
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (T001–T002) + Phase 2 (T003)
2. Phase 3: US1 (T004–T007)
3. **STOP and VALIDATE**: Idle timer works, 401 triggers refresh, expired session redirects to home
4. Ship — users no longer get cut off while actively using the app

### Incremental Delivery

1. Phase 1–3 (US1) → active session management working
2. Phase 4 (US2) → summary page available
3. Phase 5 (US3) → dashboard navigation improved
4. Phase 6 (US4) → form layout polished
5. Each phase independently testable and deliverable

---

## Notes

- `useIdleTimeout` hook must guard against running when `user` is null (e.g., on the login page) — mount conditionally inside `AuthProvider` using the `state.user` check
- The 401 intercept in `api.ts` must NOT retry `POST /api/auth/refresh` itself (infinite loop prevention) — check the request path before retrying
- For US2 summary, fetch all guests without pagination (`pageSize=1000` or use Sequelize's `findAll` directly) — the summary is a bounded read of a single wedding's data
- Dashboard event cards navigate to the Events page listing — not to a specific event anchor. This is per spec assumption (FR-007)
- CSS changes for US3 and US4 touch `styles.css` — run these in sequence if doing US3 and US4 simultaneously to avoid edit conflicts
