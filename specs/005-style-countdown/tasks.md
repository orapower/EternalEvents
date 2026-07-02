# Tasks: Site Styling & Wedding Countdown

**Input**: Design documents from `specs/005-style-countdown/`

**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ quickstart.md ✅

**Tests**: No automated test tasks — both features are frontend-only. US1 is validated visually; US2 (`useCountdown` hook) is validated by observation and TypeScript type-check.

**Organization**: US1 (style) is implemented first because it establishes the CSS tokens and surface variables that the US2 countdown component will be styled against.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- Exact file paths included in every description

---

## Phase 1: Setup

**Purpose**: Add the Google Fonts dependency before any CSS rules that use it are written.

- [X] T001 Add Google Fonts preconnect and Josefin Sans `<link>` tags to `frontend/index.html` — insert before `</head>`: `<link rel="preconnect" href="https://fonts.googleapis.com">`, `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`, `<link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@300&display=swap" rel="stylesheet">`

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Replace the CSS custom property tokens — this is the shared foundation that all US1 style tasks and the US2 countdown component styles depend on.

**⚠️ CRITICAL**: All downstream style tasks reference the new tokens. Complete before Phase 3.

- [X] T002 Replace the `:root` CSS custom property block in `frontend/src/styles.css` with the warm neutral token system: `--bg: #F5F0EB`, `--surface: #FDFAF6`, `--text: #2C2C2C`, `--text-muted: #8A7F76`, `--accent: #B5936B`, `--accent-dark: #8C6F4A`, `--border: #E8DDD4`, `--shadow: 0 1px 4px rgba(44,35,28,0.06)` — remove `--chg-red` and `--chg-red-dark`; keep `--white`, `--radius`, `--nav-h`

**Checkpoint**: Token foundation in place — ready for story implementation.

---

## Phase 3: User Story 1 — Visual Style Refresh (Priority: P1) 🎯 MVP

**Goal**: Every page shares a warm neutral palette, Josefin Sans uppercase headings, and generous whitespace.

**Independent Test**: Run `cd frontend && npm run dev`, navigate to the weddings list, a wedding dashboard, and the login page — all should show cream backgrounds, uppercase-tracked headings, and champagne gold accents (no grey or red).

### Implementation for User Story 1

- [X] T003 [US1] Add global heading typography rules to `frontend/src/styles.css` — apply `font-family: 'Josefin Sans', sans-serif; font-weight: 300; text-transform: uppercase; letter-spacing: 0.1em;` to `h1, h2, h3, h4` and to any explicit class-based heading selectors (`.nav-brand`, `.summary-notes-heading`)
- [X] T004 [US1] Update all `var(--chg-red)` references in `frontend/src/styles.css` to `var(--accent)` and all `var(--chg-red-dark)` references to `var(--accent-dark)` — affects `.btn-primary`, `.btn-danger`, `.btn-sm`, `a`, `[role="alert"]`, `.spinner` border-top, `.admin-tabs button.active`
- [X] T005 [US1] Update navbar styles in `frontend/src/styles.css` — set `.navbar` background to `var(--surface)`, `.nav-brand` color to `var(--accent)`; refine border to `1px solid var(--border)`
- [X] T006 [US1] Update card and surface styles in `frontend/src/styles.css` — set `.wedding-card`, `.event-column`, `.modal`, `.dashboard-event-card`, `.summary-event-card`, `.summary-guest-card`, `.guest-sidebar` backgrounds to `var(--surface)`; update `box-shadow` to `var(--shadow)`; update border colors to `var(--border)`
- [X] T007 [US1] Update form, input, and auth styles in `frontend/src/styles.css` — set `input`, `textarea`, `select` border to `var(--border)` and focus ring to `var(--accent)`; update `.auth-form` to use `var(--surface)` background
- [X] T008 [US1] Update body background in `frontend/src/styles.css` — set `body { background: var(--bg); }` and verify `page` layout uses `var(--bg)` as its outer background

**Checkpoint**: Visual style complete. Open `/weddings` and verify cream palette, Josefin Sans uppercase headings, and champagne gold accents site-wide before proceeding to US2.

---

## Phase 4: User Story 2 — Wedding Countdown Clock (Priority: P1)

**Goal**: Each wedding card on the list and each wedding dashboard shows a live ticking countdown (days / hrs / min / sec) or an appropriate state indicator.

**Independent Test**: With the dev server running, find a wedding with a future date on `/weddings` — a live countdown should tick every second. For a past wedding, "Wedding day has passed" should appear. No page refresh needed for updates.

### Implementation for User Story 2

- [X] T009 [US2] Create `frontend/src/hooks/useCountdown.ts` — export `useCountdown(weddingDate: string | null)` returning `{ days: number, hours: number, minutes: number, seconds: number, state: 'future' | 'today' | 'past' | 'nodate' }`; use `setInterval(1000)` in `useEffect`; compute target as `new Date(weddingDate).setHours(0,0,0,0)` (midnight local time on wedding day); return `state='nodate'` if input is null/empty, `state='past'` if diff < 0 and not today, `state='today'` if local date string matches weddingDate, `state='future'` otherwise; clear interval on cleanup
- [X] T010 [US2] Create `frontend/src/components/wedding/WeddingCountdown.tsx` — accepts `{ weddingDate: string | null }`, calls `useCountdown`; renders: `state='nodate'` → `<span className="countdown-nodate">No date set</span>`; `state='past'` → `<span className="countdown-past">Wedding day has passed</span>`; `state='today'` → `<span className="countdown-today">Today!</span>`; `state='future'` → four `.countdown-unit` spans (days / hrs / min / sec) inside a `.countdown-units` wrapper, each with a `.countdown-label` below the number; zero-pad seconds and minutes to two digits
- [X] T011 [P] [US2] Add countdown CSS to `frontend/src/styles.css` — `.countdown-units { display: flex; gap: 16px; margin-top: 8px; }`, `.countdown-unit { display: flex; flex-direction: column; align-items: center; }`, `.countdown-number { font-size: 1.5rem; font-weight: 300; color: var(--text); line-height: 1; }`, `.countdown-label { font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-top: 2px; }`, `.countdown-past, .countdown-nodate, .countdown-today { font-size: 0.85rem; color: var(--text-muted); margin-top: 6px; font-style: italic; }`, `.countdown-today { color: var(--accent); font-style: normal; font-weight: 500; }`
- [X] T012 [P] [US2] Add `<WeddingCountdown weddingDate={w.weddingDate} />` inside each wedding card in `frontend/src/pages/WeddingsPage.tsx` — import the component; place it after the `<div className="wedding-meta">` block
- [X] T013 [P] [US2] Add `<WeddingCountdown weddingDate={wedding.weddingDate} />` in `frontend/src/pages/WeddingDashboardPage.tsx` — import the component; place it after the `<p className="wedding-date">` element in the page header div

**Checkpoint**: Countdown visible and ticking on both the weddings list and wedding dashboard.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Type-safety verification and manual end-to-end validation.

- [X] T014 Run TypeScript type-check to confirm no type errors in new files: `cd frontend && npx tsc --noEmit`
- [X] T015 Manual validation — run quickstart.md scenarios 1–6: visual style check, countdown on list (future), countdown on dashboard (future), past wedding indicator, no-date placeholder, mobile 375px viewport

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — T002 CSS tokens BLOCK all styling tasks
- **US1 (Phase 3)**: Depends on Phase 2 — T003–T008 all edit `styles.css` and must run sequentially (same file)
- **US2 (Phase 4)**: Depends on Phase 2 (for tokens); T009 → T010 → (T011 ∥ T012 ∥ T013)
- **Polish (Phase 5)**: Depends on Phases 3 + 4

### Within Phase 4

```
T009 (hook) → T010 (component uses hook) → T011 ∥ T012 ∥ T013
                                            (CSS ∥ WeddingsPage ∥ DashboardPage — different files)
```

### US1 note

T003–T008 all edit `frontend/src/styles.css` — they must run sequentially within the same file.

### Parallel Opportunities

- T011, T012, T013 can run in parallel once T010 is complete (different files, no inter-dependency)
- US1 (Phase 3) and US2 (Phase 4) can start in parallel after Phase 2 — they touch different files (US1 edits `styles.css` for the base palette; US2 creates new files)

---

## Parallel Example: Phase 4 (US2)

```bash
# Once T010 is complete, these three can run concurrently:
frontend/src/styles.css               (T011 — countdown CSS)
frontend/src/pages/WeddingsPage.tsx   (T012 — add component to list)
frontend/src/pages/WeddingDashboardPage.tsx  (T013 — add component to dashboard)
```

---

## Implementation Strategy

### MVP (US1 only — Phases 1 → 2 → 3)

1. Phase 1: Add Google Fonts
2. Phase 2: Replace CSS tokens
3. Phase 3: Apply typography, button, nav, card, form style rules
4. **STOP and VALIDATE**: Visual style complete — ship if countdown is lower priority

### Full Delivery (all phases)

1. Complete Setup + Foundational → token foundation ready
2. Complete US1 → style fully applied across all pages
3. Complete US2 → countdown live on weddings list and dashboard
4. Phase 5: Type-check + manual validation

---

## Notes

- All US1 tasks edit `frontend/src/styles.css` — complete them sequentially to avoid conflict
- The `useCountdown` hook uses local-timezone midnight as the countdown target; no UTC conversion is needed
- `WeddingCountdown` must zero-pad minutes and seconds (e.g., `08` not `8`) for a clean clock display
- The `--chg-red` token is fully removed; run a grep after T004 to confirm no stale references remain
