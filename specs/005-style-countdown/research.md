# Research: Site Styling & Wedding Countdown

**Date**: 2026-07-01 | **Plan**: [plan.md](plan.md)

---

## Finding 1 — Color palette: warm neutral system

**Decision**: Replace the current grey/red palette with a warm neutral system.

| Token | Value | Role |
|-------|-------|------|
| `--bg` | `#F5F0EB` | Page background (warm cream) |
| `--surface` | `#FDFAF6` | Card/modal surfaces (near-white) |
| `--text` | `#2C2C2C` | Primary text (deep charcoal) |
| `--text-muted` | `#8A7F76` | Secondary text (warm grey) |
| `--accent` | `#B5936B` | Interactive elements, links (champagne gold) |
| `--accent-dark` | `#8C6F4A` | Hover/pressed states |
| `--border` | `#E8DDD4` | Dividers, card outlines (warm linen) |
| `--shadow` | `0 1px 4px rgba(44,35,28,0.06)` | Minimal lift shadow |

**Rationale**: thewhitefiles.com uses warm travertine/cream backgrounds, warm grey surfaces, and deep charcoal text. The existing `--chg-red` is a corporate branding color unsuitable for a personal wedding application. Champagne gold (`#B5936B`) provides a premium accent that reads as wedding-appropriate without being clichéd.

**Alternatives considered**:
- Keeping `--chg-red` with neutral backgrounds: rejected — accent color still reads "corporate."
- Dusty rose accent: valid alternative but champagne gold is more gender-neutral and matches the reference site's warm tones.
- Sage green accent: popular for modern weddings but shifts the palette away from the warm neutral reference.

---

## Finding 2 — Typography: Josefin Sans for headings

**Decision**: Load "Josefin Sans" from Google Fonts for all headings. Apply uppercase + wide letter-spacing. Keep system font stack for body text.

**Josefin Sans settings**:
- `font-family: 'Josefin Sans', sans-serif`
- `font-weight: 300` (light weight reads elegantly in uppercase)
- `text-transform: uppercase`
- `letter-spacing: 0.1em` (generous tracking)

**Rationale**: thewhitefiles.com analysis confirmed "uppercase with generous letter-spacing" using a clean, modern sans-serif. Josefin Sans is a geometric sans with an editorial quality designed specifically for display use — it pairs naturally with uppercase styling. It is free on Google Fonts, widely cached, and loads a single weight (300) to minimise render impact.

**Alternatives considered**:
- Playfair Display (serif): elegant for weddings but clashes with the site's sans-serif card-and-list layout; harder to render well at small sizes.
- Cormorant Garamond (serif): beautiful but uppercase application feels heavy; reserved for photo-heavy editorial contexts.
- Raleway: similar geometric sans but Josefin Sans has cleaner uppercase geometry.
- No font change (system font only): would not achieve the editorial heading character; rejected.

**Google Fonts URL**: `https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@300&display=swap`
Added to `frontend/index.html` `<head>`.

---

## Finding 3 — Countdown clock: native Date arithmetic, no library

**Decision**: Implement the countdown as a custom React hook (`useCountdown`) using `setInterval(1000ms)` and native `Date` arithmetic. No external package.

**Hook signature**:
```
useCountdown(weddingDate: string | null):
  { days, hours, minutes, seconds, state: 'future' | 'today' | 'past' | 'nodate' }
```

**Target time**: midnight at the START of the wedding date in the browser's local timezone. This gives the most intuitive "N days to go" reading. "Today" is triggered when `days === 0` and `hours === 0` and the date string matches today's local date.

**Cleanup**: `clearInterval` returned from `useEffect` cleanup — no memory leaks. The interval is set/cleared when the component mounts/unmounts, not on each tick.

**Rationale**: A countdown is four lines of arithmetic (`totalMs / (1000 * 60 * 60 * 24)` etc.). Adding a library for this would violate Constitution Principle IV (YAGNI). The native approach is zero-dependency, tested by observation, and trivially understandable.

**Alternatives considered**:
- `react-countdown-circle-timer` or similar: heavy, introduces animation complexity outside the spec scope, violates YAGNI.
- Server-side computed countdown: no benefit — countdown state changes every second and is entirely derived from `weddingDate` + current time; no DB round-trips needed.

---

## Finding 4 — No backend changes required

**Decision**: Both features are entirely frontend. No new API endpoints, no schema changes, no migrations.

**Rationale**:
- Style: CSS-only.
- Countdown: derived from the existing `weddingDate` field already returned by `GET /api/weddings` and `GET /api/weddings/:id`. No new data needed.

---

## Finding 5 — Affected files

| File | Change |
|------|--------|
| `frontend/index.html` | Add Google Fonts `<link>` for Josefin Sans |
| `frontend/src/styles.css` | Replace CSS custom properties; update typography, card, button, nav, and layout rules |
| `frontend/src/hooks/useCountdown.ts` | New: countdown hook |
| `frontend/src/components/wedding/WeddingCountdown.tsx` | New: countdown display component |
| `frontend/src/pages/WeddingsPage.tsx` | Add `<WeddingCountdown>` to each wedding card |
| `frontend/src/pages/WeddingDashboardPage.tsx` | Add `<WeddingCountdown>` in wedding header |
