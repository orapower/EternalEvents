# Research: Auth Session Management, Dashboard Navigation & Wedding Summary

**Date**: 2026-06-24 | **Plan**: [plan.md](plan.md)

---

## Finding 1 — Auth form label alignment: missing CSS rule

**Decision**: The fix is a two-line CSS addition to `frontend/src/styles.css` — add `.auth-form label` rules mirroring the existing `.form label` rule.

**Rationale**: The existing `.form label` rule at line 108 of `styles.css` applies `display: flex; flex-direction: column; gap: 4px; font-weight: 500` — which correctly stacks label text above its input. This rule targets `.form`, but both `LoginForm.tsx` and `RegisterForm.tsx` use `className="auth-form"`, not `className="form"`. The label elements therefore inherit browser-default `display: inline`, causing the label text and input to flow together on the same line.

**Fix**: Add `.auth-form label { display: flex; flex-direction: column; gap: 6px; font-weight: 500; margin-bottom: 12px; }` and `.auth-form h2 { margin-bottom: 20px; }` to `styles.css`.

**Alternatives considered**: Changing `className="auth-form"` to `className="form"` in both components. Rejected because `.form` and `.auth-form` serve different layout contexts and mixing them would require auditing all `.form` CSS rules for unintended side effects.

---

## Finding 2 — Session management: no frontend idle detection or 401 intercept

**Decision**: Implement idle detection purely in the frontend. The backend is unchanged. The 5-minute idle logout uses a `useIdleTimeout` custom hook. Token renewal uses silent refresh on 401.

**Rationale**:
- The access token is 15 minutes (`ACCESS_TOKEN_TTL = '15m'` in `authController.ts`). A 5-minute idle timeout is _shorter_ than the token TTL, so idle expiry always fires before the token expires naturally.
- The current `AuthContext.tsx` has no 401 handling: API errors are thrown as `ApiClientError` but there is no global handler that catches auth failures and clears the session.
- `POST /api/auth/refresh` is already implemented and works (7-day refresh token).
- The correct pattern for a short-lived JWT + long-lived refresh token is:
  1. **Intercept 401 in `api.ts`**: on any 401, attempt `POST /api/auth/refresh`. If that succeeds, re-issue the original request. If refresh also fails (expired or revoked), clear auth state and navigate to `/`.
  2. **Frontend idle timer** (`useIdleTimeout` hook): listen on `click`, `keydown`, `mousemove`, `touchstart`, `scroll` using passive event listeners. Reset a `setTimeout` of 5 minutes on each event. On timeout: call `logout()` and navigate to `/`.
  3. Mount the idle hook inside `AuthProvider` (only runs when a user is logged in).

**Access token TTL**: The backend token TTL stays at `'15m'`. The 5-minute idle threshold is enforced only in the frontend. Changing the backend TTL to 5 minutes would require token refresh every 5 minutes for active users, creating unnecessary load on a shared hosting plan.

**Alternatives considered**:
- Backend-side idle detection using session tracking in the database. Rejected: shared hosting has no background workers, and adding a session table is out of scope.
- Polling `/api/auth/me` every minute to detect expired tokens. Rejected: generates constant traffic; 401 intercept covers the same case more efficiently.

---

## Finding 3 — Dashboard event navigation: Dashboard component needs `weddingId` prop

**Decision**: Pass `weddingId` as a prop to `Dashboard.tsx` and wrap each event card `<div>` in a React Router `<Link to={/weddings/:weddingId/events}>`.

**Rationale**: `WeddingDashboardPage.tsx` already has `weddingId` from `useParams`. It passes only `events` to `<Dashboard events={dashboardEvents} />`. Adding `weddingId` as a second prop is a minimal change. The link target is the Events page (not a specific event anchor) because the Events page lists all events and is already the canonical management view.

**Visual affordance**: Replace `className="dashboard-event-card"` with a styled `<Link>` that has a hover state (`cursor: pointer`, subtle border color change). The existing `.dashboard-event-card` styles will carry through via the link's className.

---

## Finding 4 — Wedding summary page: single aggregation endpoint preferred

**Decision**: Add `GET /api/weddings/:weddingId/summary` backend endpoint that returns events with notes and counts, guests with invitations and notes, and wedding notes in one response. The frontend summary page makes one API call.

**Rationale**: The summary page needs: events + their notes (N event notes requests), guests + their invitations + their notes (N guest notes requests), and wedding notes (1 request). For a wedding with 10 events and 100 guests that would be 111+ individual API calls. A single summary endpoint eliminates the N+1 problem.

**Response shape**:
```
GET /api/weddings/:weddingId/summary
→ {
    "data": {
      "events": [
        {
          "id", "name", "eventDatetime", "location",
          "counts": { "total", "newlyAdded", "invited", "accepted", "declined" },
          "notes": [ { "id", "body", "createdAt", ... } ]
        }
      ],
      "guests": [
        {
          "id", "name", "invitedBy", "contactEmail",
          "invitations": [
            { "invitationId", "eventId", "eventName", "status" }
          ],
          "notes": [ { "id", "body", "createdAt", ... } ]
        }
      ],
      "weddingNotes": [ { "id", "body", "createdAt", ... } ]
    }
  }
```

**Backend implementation**: The summary controller reuses existing query patterns from `weddingsController.ts` (dashboard counts), `eventsController.ts` (events with invitations), and `notesController.ts` (notes by notable type). No new model or migration needed.

**Frontend**: New page at `frontend/src/pages/WeddingSummaryPage.tsx` with route `/weddings/:weddingId/summary`. A "Summary" link added to the `wedding-nav` section of `WeddingDashboardPage.tsx`.

---

## Finding 5 — No schema changes required

**Decision**: This feature requires no database migrations and no model changes.

**Rationale**: All four user stories operate on existing data. The summary endpoint is a read-only aggregation. The idle timeout is frontend state management. The dashboard navigation is a link. The form alignment is CSS.
