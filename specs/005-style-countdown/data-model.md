# Data Model: Site Styling & Wedding Countdown

**Date**: 2026-07-01 | **Plan**: [plan.md](plan.md)

---

## Schema Changes

**None.** No database migrations are required. Both features are entirely frontend.

---

## Affected Existing Entities (reference)

### Wedding (existing — no changes)

The `weddingDate` field is the sole data dependency for the countdown. It is already returned by both list and detail endpoints.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Unchanged |
| name | VARCHAR | Unchanged |
| weddingDate | DATE | Drives countdown calculation — no changes |
| description | TEXT | Unchanged |

---

## New Runtime Artefacts (not persisted)

### CountdownState (ephemeral, derived in browser)

Computed from `Date.now()` and `weddingDate` on every 1-second tick inside the `useCountdown` hook. Never sent to or stored by the server.

| Field | Type | Description |
|-------|------|-------------|
| days | number | Whole days remaining (≥ 0) |
| hours | number | Remaining hours after full days (0–23) |
| minutes | number | Remaining minutes after full hours (0–59) |
| seconds | number | Remaining seconds after full minutes (0–59) |
| state | `'future' \| 'today' \| 'past' \| 'nodate'` | Drives display mode |
