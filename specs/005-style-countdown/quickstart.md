# Quickstart: Site Styling & Wedding Countdown

**Date**: 2026-07-01 | **Plan**: [plan.md](plan.md)

---

## Prerequisites

- Frontend running: `cd frontend && npm run dev` (http://localhost:5173)
- Backend running: `cd backend && npm run dev`
- At least one wedding exists with a **future** date (e.g., 2027-09-15)
- At least one wedding exists with a **past** date (e.g., 2024-01-01)

---

## Scenario 1 — Visual style matches reference aesthetic

**Goal**: Verify the warm neutral palette and editorial typography are applied site-wide.

1. Navigate to `http://localhost:5173`
2. Open any page (home, weddings list, wedding dashboard)

**Expected**:
- Page background is a warm cream, not stark white or grey
- All section headings render in uppercase with wide letter-spacing using Josefin Sans
- Buttons, cards, and links use a warm gold/champagne accent instead of CHG red
- Generous whitespace between content sections
- No page retains the old grey background or red branding

---

## Scenario 2 — Countdown on weddings list (future wedding)

**Goal**: Verify a live countdown appears on each upcoming wedding card.

1. Navigate to `/weddings`
2. Locate a wedding card with a future date

**Expected**:
- Below the wedding date, a countdown is visible: e.g., `"247 days  14 hrs  32 min  08 sec"`
- Wait 5 seconds — the seconds value decrements in real time
- No page refresh is required for the clock to update

---

## Scenario 3 — Countdown on wedding dashboard (future wedding)

**Goal**: Verify the countdown also appears on the individual wedding dashboard.

1. Click a wedding card with a future date
2. Observe the wedding header area

**Expected**:
- Countdown is visible below the wedding date in the header
- Same live-ticking behavior as Scenario 2

---

## Scenario 4 — Past wedding shows "passed" indicator

**Goal**: Verify that a wedding whose date has already occurred does not show a ticking countdown.

1. On the weddings list, locate a wedding with a past date

**Expected**:
- No days/hours/minutes/seconds countdown is visible
- A "Wedding day has passed" indicator appears in its place

---

## Scenario 5 — Wedding with no date shows placeholder

**Goal**: Verify graceful handling of a wedding without a date.

*(If no such wedding exists, create one via the API or leave the date blank during creation.)*

**Expected**:
- No countdown or "passed" indicator appears
- A neutral "No date set" placeholder appears instead

---

## Scenario 6 — Mobile responsiveness

**Goal**: Verify layout and countdown are correct on a narrow viewport.

1. Open browser dev tools → set viewport to 375px wide (iPhone SE)
2. Navigate to `/weddings` and a wedding dashboard

**Expected**:
- Countdown units remain readable and do not overflow horizontally
- No horizontal scrollbar appears
- Headings remain legible in uppercase tracking at mobile size

---

## Automated checks

```bash
# Frontend type-check (catches TypeScript errors in new files)
cd frontend && npx tsc --noEmit

# Frontend tests (if any exist)
cd frontend && npm test
```
