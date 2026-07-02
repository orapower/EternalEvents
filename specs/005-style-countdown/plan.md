# Implementation Plan: Site Styling & Wedding Countdown

**Branch**: `005-style-countdown` | **Date**: 2026-07-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/005-style-countdown/spec.md`

---

## Summary

Replace the current grey/red palette and system-font UI with a warm neutral aesthetic inspired by thewhitefiles.com — cream backgrounds, deep charcoal text, champagne gold accents, and uppercase-tracked headings using Josefin Sans. Simultaneously, add a live countdown clock (days / hours / minutes / seconds) to each wedding card on the weddings list and the wedding dashboard. Both features are entirely frontend; no API changes, no migrations.

---

## Technical Context

**Language/Version**: TypeScript 5 · React 18 · Vite

**Primary Dependencies** (additions):
- Google Fonts CDN — "Josefin Sans" weight 300 (single `<link>` in `index.html`, no npm package)
- No new npm packages

**Storage**: PostgreSQL — no schema changes

**Testing**: Manual visual inspection per `quickstart.md`; TypeScript `--noEmit` type-check validates hook and component types

**Target Platform**: A2 Hosting shared plan (same as existing)

**Project Type**: Web application — frontend SPA only for this feature

**Performance Goals**: Countdown `setInterval` fires every 1 second — negligible CPU. Google Fonts loads from CDN with `display=swap` to prevent render-blocking.

**Constraints**: No external countdown library (YAGNI). No backend changes.

**Scale/Scope**: Single-user personal application; style changes affect ~10 pages/components.

---

## Constitution Check

| Principle | Gate | Status | Notes |
|-----------|------|--------|-------|
| **I. Test-First** | `useCountdown` hook logic is independently testable; visual style validated via quickstart.md inspection scenarios | ✅ PASS | Hook returns deterministic output from a fixed `weddingDate` input — unit-testable. Style is visual-only; acceptance via quickstart scenarios |
| **II. Separation of Concerns** | Style lives in `styles.css`; countdown logic in `useCountdown` hook; display in `WeddingCountdown` component | ✅ PASS | Hook has no UI; component has no business logic |
| **III. API Contract Integrity** | No API changes | ✅ PASS | Both features are frontend-only; existing endpoints unchanged |
| **IV. Simplicity / YAGNI** | Native `Date` arithmetic only; no countdown library; no CSS framework | ✅ PASS | Countdown is ~15 lines of arithmetic; zero new dependencies |
| **V. Security by Default** | No user input processed; no new API surface | ✅ PASS | Purely presentational changes |

*Post-design re-check*: All principles confirmed. No violations.

---

## Project Structure

### Documentation (this feature)

```text
specs/005-style-countdown/
├── plan.md              # This file
├── research.md          # Provider choices, palette, font, countdown approach
├── data-model.md        # No schema changes — reference only
├── quickstart.md        # 6 manual validation scenarios
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Source Code (affected files only)

```text
frontend/
├── index.html                                        # Add Josefin Sans Google Fonts <link>
└── src/
    ├── styles.css                                    # Replace palette, typography, card, button, nav rules
    ├── hooks/
    │   └── useCountdown.ts                           # New: countdown hook
    ├── components/wedding/
    │   └── WeddingCountdown.tsx                      # New: countdown display component
    └── pages/
        ├── WeddingsPage.tsx                          # Add <WeddingCountdown> to each wedding card
        └── WeddingDashboardPage.tsx                  # Add <WeddingCountdown> in wedding header
```

---

## Implementation Notes

### CSS custom properties — updated tokens

Replace the `:root` block in `styles.css`:

```
Old → New
--chg-red: #c92006    →  --accent: #B5936B
--chg-red-dark: …     →  --accent-dark: #8C6F4A
--bg: #f7f7f7         →  --bg: #F5F0EB
(new) --surface       →  --surface: #FDFAF6
--text: #1a1a1a       →  --text: #2C2C2C
--text-muted: #666    →  --text-muted: #8A7F76
--border: #ddd        →  --border: #E8DDD4
--shadow              →  0 1px 4px rgba(44,35,28,0.06)
--white: #fff         →  keep (used for pure white where needed)
```

All existing references to `var(--chg-red)` in CSS are replaced with `var(--accent)`. The token `--chg-red` is removed.

### Typography

Add to `index.html` `<head>`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@300&display=swap" rel="stylesheet">
```

Add to `styles.css` `:root` or global heading rules:
```css
h1, h2, h3, h4 {
  font-family: 'Josefin Sans', sans-serif;
  font-weight: 300;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
```

Body font remains the system font stack (no change).

### `useCountdown` hook

```
useCountdown(weddingDate: string | null):
  { days: number, hours: number, minutes: number, seconds: number,
    state: 'future' | 'today' | 'past' | 'nodate' }

Algorithm:
  if weddingDate is null/empty → return state='nodate', all zeros
  targetMs = new Date(weddingDate).setHours(0,0,0,0)   ← midnight start of wedding day (local)
  nowMs = Date.now()
  diff = targetMs - nowMs
  if diff < 0 and date !== today → state='past'
  if date === today (local date string match) → state='today'
  else → state='future', compute days/hours/minutes/seconds from diff

setInterval(tick, 1000) inside useEffect; clearInterval on cleanup.
```

### `WeddingCountdown` component

```
Props: { weddingDate: string | null }

Renders:
  state='nodate'  → <span className="countdown-nodate">No date set</span>
  state='past'    → <span className="countdown-past">Wedding day has passed</span>
  state='today'   → <span className="countdown-today">Today!</span>
  state='future'  → four labeled units: days / hrs / min / sec
```

Add CSS for `.countdown-*` and `.countdown-units` to `styles.css`.

### WeddingsPage.tsx

Inside each `<li className="wedding-card">`, after the existing `<div className="wedding-meta">`, add:
```tsx
<WeddingCountdown weddingDate={w.weddingDate} />
```

### WeddingDashboardPage.tsx

In the page header `<div>`, after the `<p className="wedding-date">` line, add:
```tsx
<WeddingCountdown weddingDate={wedding.weddingDate} />
```

---

## Complexity Tracking

No constitution violations. No complexity exceptions required.
