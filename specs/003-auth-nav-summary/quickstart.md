# Quickstart: Auth Session Management, Dashboard Navigation & Wedding Summary

**Date**: 2026-06-24 | **Plan**: [plan.md](plan.md) | **Contracts**: [contracts/summary.md](contracts/summary.md)

---

## Prerequisites

- Backend running on `http://localhost:3001` (`cd backend && npm run dev`)
- Frontend running on `http://localhost:5173` (`cd frontend && npm run dev`)
- A registered user account with at least one wedding, two events, three guests, and notes on each

---

## Scenario 1 — Idle timeout kicks in after 5 minutes of inactivity (US1)

**Goal**: Verify a user who stops interacting is redirected to home after 5 minutes.

1. Log in as a test user and navigate to any protected page (`/weddings`)
2. Stop all interaction for 5 minutes (no clicks, keystrokes, mouse movement)
3. Wait for the browser to redirect to `/`

**Expected outcomes**:
- After 5 minutes of inactivity, the user is on the home page
- The user sees no error or blank screen — just the normal unauthenticated home page
- The user can log in again normally from the home page

*For faster testing*: temporarily reduce the idle timer constant in `useIdleTimeout.ts` to 10 seconds, verify redirect, restore to 5 minutes.

---

## Scenario 2 — Active user stays logged in (US1)

**Goal**: Verify activity resets the idle timer.

1. Log in and navigate to `/weddings`
2. Click around, navigate to the guests page, back to dashboard — at least one interaction every 4 minutes
3. After 10 minutes of active use, verify the session is still valid

**Expected outcome**: No redirect occurs during the active-use period.

---

## Scenario 3 — 401 response triggers graceful redirect (US1)

**Goal**: Verify that an expired token during an in-flight request redirects to home cleanly.

1. Log in and navigate to `/weddings/:id`
2. Expire the session manually (clear cookies in DevTools, or wait for token TTL)
3. Make a new action on the page (e.g., click a button that makes an API call)

**Expected outcome**: The user is taken to the home page, not shown a raw error message.

---

## Scenario 4 — Login/registration form alignment (US4)

**Goal**: Verify form labels sit above their inputs.

1. Navigate to `/login`
2. Inspect each field — "Email" should appear directly above the email input, "Password" directly above the password input
3. Navigate to `/register`
4. Verify "Name", "Email", "Password (8+ characters)" each sit above their respective inputs
5. Resize browser to 375px width — verify labels and inputs remain aligned and nothing overflows

**Expected outcome**: No label appears on the same line as an input or floats between two inputs.

---

## Scenario 5 — Dashboard event card navigation (US3)

**Goal**: Verify clicking an event card navigates to the Events page.

1. Navigate to the wedding dashboard (`/weddings/:id`)
2. Find the Event Dashboard section with event cards
3. Click any event card
4. Verify the browser navigates to `/weddings/:id/events`
5. Hover over an event card — verify a pointer cursor or visual highlight appears

**Expected outcome**: Single click on event card = navigation to Events page.

---

## Scenario 6 — Wedding summary page (US2)

**Goal**: Verify the summary page shows all data correctly.

**Setup**: Ensure the test wedding has:
- 2 events, each with at least 1 note
- 3 guests assigned to events with different statuses (1 accepted, 1 declined, 1 newly_added)
- 1 note on at least one guest
- 1 note on the wedding itself

1. Navigate to the wedding dashboard
2. Click the "Summary" navigation link
3. Verify URL changes to `/weddings/:id/summary`

**Expected outcomes**:
- Both events appear, each with their datetime, location, RSVP counts, and notes
- The RSVP totals match what's shown on the Guests page
- All three guests appear with their invitation status per event
- Guest notes appear under the correct guest
- The "Wedding Notes" section at the bottom shows the wedding-level note
- Empty-state messages appear for categories with no data (e.g., "No notes" under an event with no notes)

---

## Automated test commands

```bash
# Run backend contract test for summary endpoint
cd backend && npx jest tests/contract/weddings.test.ts --runInBand

# Run integration test for summary data correctness  
cd backend && npx jest tests/integration/summary.test.ts --runInBand
```
