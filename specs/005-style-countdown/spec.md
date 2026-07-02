# Feature Specification: Site Styling & Wedding Countdown

**Feature Branch**: `005-style-countdown`

**Created**: 2026-07-01

**Status**: Draft

**Input**: User description: "I want to style my eternal events site. I want it to follow the style found at this website: https://www.thewhitefiles.com/ In addition, I would like a countdown clock on each of the weddings so that I can see how long before the wedding event happens."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Visual Style Refresh (Priority: P1)

A logged-in planner navigates through the site and experiences a refined, premium aesthetic: warm neutral backgrounds, generous whitespace, elegant uppercase headings with wide letter-spacing, and a calm editorial feel inspired by thewhitefiles.com. Every page — login, register, weddings list, wedding dashboard, events, guests, summary — shares a cohesive visual language.

**Why this priority**: The style refresh affects every page and establishes the visual foundation the countdown and all future features will build on. It should be in place before new UI elements are added.

**Independent Test**: Open the application, navigate to at least three pages (weddings list, a wedding dashboard, and the summary), and verify that all pages share a cream/neutral palette, uppercase tracked headings, and generous whitespace. No page should have mismatched colors, cramped layouts, or inconsistent typography.

**Acceptance Scenarios**:

1. **Given** a user on any page, **When** they look at the page headings, **Then** all section headings appear in uppercase with wide letter-spacing and a clean, modern font.
2. **Given** a user on any page, **When** they observe the background and surface colors, **Then** they see warm neutral tones (cream, off-white, warm grey) rather than bright white or saturated colors.
3. **Given** a user viewing a list of items (events, guests, weddings), **When** the list is displayed, **Then** each item has generous spacing so the layout feels curated, not crowded.
4. **Given** a user on a mobile device, **When** they view any page, **Then** the refined aesthetic is preserved and no layout breaks occur.

---

### User Story 2 — Wedding Countdown Clock (Priority: P1)

A logged-in planner views their weddings and sees a live countdown clock on each wedding showing how much time remains until the wedding date. The clock updates in real time, helping the planner instantly assess urgency across all events they are managing.

**Why this priority**: Equal priority to the style refresh — the countdown is the primary new functional addition and is most useful when presented within the styled interface.

**Independent Test**: Open the weddings list. For a wedding with a future date, verify that a countdown showing days, hours, minutes, and seconds is visible and updating. For a past wedding, verify a clear "past" indicator is shown instead.

**Acceptance Scenarios**:

1. **Given** a planner views the weddings list, **When** a wedding has a future date, **Then** a live countdown showing days, hours, minutes, and seconds until the wedding date is displayed on that wedding's card.
2. **Given** a planner views a wedding's own dashboard, **When** the wedding has a future date, **Then** the same live countdown is visible prominently near the wedding name and date.
3. **Given** the countdown is running, **When** the planner watches for one minute, **Then** the seconds and minutes values update in real time without requiring a page refresh.
4. **Given** a wedding whose date has already passed, **When** the planner views it, **Then** the countdown is replaced by a clear "Wedding day has passed" indicator rather than a negative value.
5. **Given** a wedding date is today, **When** the planner views it, **Then** the countdown shows zero days and displays "Today!" prominently.

---

### Edge Cases

- What happens when a wedding has no date set? The countdown should not render; instead show a placeholder prompting the planner to add a date.
- What happens when the browser tab is in the background? The countdown should resume accurately when the tab is brought back into focus (no drift).
- What happens when a planner has many weddings with a mix of future and past dates? Past weddings should be visually de-emphasised compared to upcoming ones.
- What happens on a very small screen where the countdown would overflow? Each unit (days, hours, minutes, seconds) must remain legible without wrapping awkwardly.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every page in the application MUST share a cohesive color palette based on warm neutrals: cream or off-white backgrounds, warm grey surfaces, and deep charcoal text.
- **FR-002**: All headings and section labels MUST render in uppercase with generous letter-spacing, giving the site an editorial, refined character.
- **FR-003**: Page layouts MUST use generous whitespace between content blocks so the interface feels curated rather than dense.
- **FR-004**: The weddings list page MUST display a live countdown clock on each wedding card showing the time remaining until the wedding date.
- **FR-005**: Each individual wedding's dashboard MUST display the same live countdown clock near the wedding name and date.
- **FR-006**: The countdown clock MUST display days, hours, minutes, and seconds, updating every second in real time.
- **FR-007**: When a wedding date has already passed, the countdown MUST be replaced by a "Wedding day has passed" indicator.
- **FR-008**: When the wedding date is the current calendar day, the countdown MUST display a "Today!" indicator rather than a ticking clock.
- **FR-009**: When a wedding has no date recorded, no countdown MUST be shown; a "No date set" placeholder MUST appear in its place.
- **FR-010**: The visual style MUST be consistent and correct on both desktop and mobile viewports.

### Key Entities

- **Wedding**: An existing entity. The `weddingDate` field drives the countdown. No schema changes are required.
- **Countdown**: A derived, real-time value calculated from the difference between the current time and the wedding date. It is never stored.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A planner reviewing all their weddings can immediately see how many days remain for each upcoming wedding without opening any individual wedding page.
- **SC-002**: The countdown clock updates every second with no visible lag or stutter when the planner keeps a page open.
- **SC-003**: All pages of the application visually match the warm-neutral, typographically refined aesthetic — no page retains the previous unrestyled appearance.
- **SC-004**: A new visitor to the site can describe its aesthetic as "elegant," "premium," or "clean" without prompting.
- **SC-005**: The restyled interface and countdown are fully usable on a 375px-wide mobile viewport without horizontal scrolling or layout breakage.

## Assumptions

- The visual style targets the design language of thewhitefiles.com: warm cream/travertine/neutral palette, uppercase tracked headings, clean minimal typography, generous whitespace, and an editorial rather than playful tone.
- The countdown clock is display-only and requires no new data entry from the user — it derives from the existing `weddingDate` field.
- The countdown shows time until midnight on the wedding date (start of day) rather than a specific ceremony time, since ceremony time is not currently stored.
- Past weddings remain visible and navigable; they are simply shown with a "passed" indicator rather than a countdown.
- The style refresh applies to all existing pages; no new pages are introduced by this feature.
- Custom fonts, if required to match the reference aesthetic, will be loaded from a web font service with appropriate fallbacks.
- Dark mode is out of scope for this feature.
