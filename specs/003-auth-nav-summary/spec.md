# Feature Specification: Auth Session Management, Dashboard Navigation & Wedding Summary

**Feature Branch**: `003-auth-nav-summary`

**Created**: 2026-06-24

**Status**: Draft

**Input**: User description: "The user authentication works well until the 15 minute timeout occurs. The user should be extended if they are still actively using the application and only truly timeout if they have been idle for the full number of minutes. If they are timed out they should be taken to the unauthenticated home page where they can then login again if they choose. The login and registration forms also need to align the labels with the inputs. Right now they span across lines and looks sloppy. The registration and login forms should follow good visual practices and make it clear what information goes with which field. Change the inactivity timeout from 15 minutes to 5 minutes. Another feature is that from the wedding event dashboard, I should be able to click on any of the events in the event dashboard and be taken to the events page. I would also like a wedding summary page where for the given wedding I can see all of the events with notes and the guests (with their invitation statuses and notes). I want to see the totals for each event within the summary as well. At the bottom of the summary, I would also like to see all of the notes for the wedding."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Idle-Aware Session Management (Priority: P1)

A logged-in user interacts with the application throughout the day. As long as they keep using it — clicking, navigating, submitting forms — their session stays alive. Only when they walk away from their desk for 5 or more consecutive minutes without any interaction does the system end the session and redirect them to the home page. At that point they can choose to log back in.

**Why this priority**: The current hard 15-minute cutoff forcibly ends sessions for active users in the middle of their work, causing frustration and data loss. Making the timeout idle-based restores expected behavior and reduces support friction. Reducing from 15 to 5 minutes tightens security for genuinely abandoned sessions.

**Independent Test**: Log in, interact with the app (navigate, click) for 8 minutes, verify no timeout occurs. Then sit idle for 5 minutes, verify the session ends and the browser redirects to the home page (not an error screen).

**Acceptance Scenarios**:

1. **Given** a user is logged in and actively navigating the app, **When** 5 minutes pass while they continue interacting, **Then** their session remains valid and they are not redirected.
2. **Given** a user is logged in and becomes idle (no clicks, keystrokes, or navigation), **When** exactly 5 minutes of inactivity elapses, **Then** the session ends and the user is taken to the home page.
3. **Given** a user is timed out and reaches the home page, **When** they choose to log in again, **Then** the login flow works normally and returns them to their previous context or the main weddings page.
4. **Given** a user's session expires while they are on a protected page and they make a subsequent request, **When** the system detects the session is invalid, **Then** they are redirected to the home page rather than seeing an error or blank screen.

---

### User Story 2 - Wedding Summary Page (Priority: P2)

From the wedding dashboard, a user can open a "Summary" view for the entire wedding. The summary shows every event (with its notes), every guest (with their invitation status per event and their notes), running totals per event, and all wedding-level notes at the bottom — all on a single read-only page.

**Why this priority**: Wedding coordinators need a consolidated view to review and share the current state of the wedding. Without it they must visit three separate pages to gather the same information. A single summary is the most-requested oversight tool for the application.

**Independent Test**: Navigate to the summary page from a wedding with at least two events, five guests, two invitation statuses, and one note per category (event note, guest note, wedding note). Verify all data is present, totals are correct, and nothing requires navigation away from the page.

**Acceptance Scenarios**:

1. **Given** a wedding has events, guests, invitations, and notes, **When** the user opens the Wedding Summary page, **Then** they see every event listed with its datetime and location, the count of guests in each RSVP status (newly added, invited, accepted, declined), and any notes attached to the event.
2. **Given** a wedding has guests assigned to events, **When** the user views the summary, **Then** each guest is listed with the name of every event they are invited to and their status for each, along with any notes written about that guest.
3. **Given** a wedding has notes attached directly to the wedding record, **When** the user views the summary, **Then** those wedding-level notes appear as a section at the bottom of the summary page.
4. **Given** no data exists in a category (e.g., no notes for an event), **When** the user views the summary, **Then** that section shows a clear "None" or empty state rather than hiding the section entirely.

---

### User Story 3 - Dashboard Event Navigation (Priority: P3)

On the wedding event dashboard, each event card is clickable and takes the user directly to the Events page for that wedding, so they can manage that event without having to navigate through a separate "Events" menu link.

**Why this priority**: The current dashboard shows event summaries but provides no quick path to drill into them. Adding clickable event cards removes one navigation step and makes the dashboard more useful as a launchpad.

**Independent Test**: From a wedding dashboard with at least two events, click one event card. Verify the browser navigates to the Events page for that wedding.

**Acceptance Scenarios**:

1. **Given** the user is on a wedding dashboard, **When** they click any event card, **Then** they are taken to the Events page for that wedding.
2. **Given** a dashboard event card is clickable, **When** the user hovers over it, **Then** a visual affordance (cursor change, hover highlight, or similar) indicates it is interactive.

---

### User Story 4 - Login and Registration Form Polish (Priority: P4)

The login and registration forms are restyled so that each field label is clearly aligned with its input and the overall layout follows standard form design conventions — labels above inputs (or clearly inline), with consistent spacing and grouping that makes it obvious which label belongs to which field.

**Why this priority**: The current forms are functional but visually messy — labels and inputs wrap across lines unpredictably. Fixing this is low risk, standalone, and directly improves the first impression for all new users.

**Independent Test**: Open the login and registration pages on a desktop browser and a mobile-width viewport. Verify each label sits directly above (or inline with) its corresponding input, that fields are clearly separated from each other, and that the form looks clean and professional.

**Acceptance Scenarios**:

1. **Given** a user visits the login page, **When** they view the form, **Then** each label is visually associated with exactly one input — no label appears ambiguously between two inputs or wraps onto a new line away from its input.
2. **Given** a user visits the registration page, **When** they view the form, **Then** all fields (name, email, password, confirm password) are clearly grouped and labeled with consistent vertical rhythm.
3. **Given** a user views either form on a narrow mobile viewport (375px wide), **When** they look at the form, **Then** labels and inputs remain associated and do not overlap or run off the screen.

---

### Edge Cases

- What happens when the user is active but the server returns a session-expired error on a background action? The system should detect the 401 and redirect gracefully rather than showing an API error message.
- What happens on the summary page if a guest has been invited to every event? All invitations must appear correctly without truncation.
- What happens if the wedding has zero events or zero guests? The summary page must handle empty states gracefully for each section.
- What happens if a user opens the app in two tabs? Activity in either tab should reset the idle timer; a session expiry in one tab should be reflected when they next interact in the other tab.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The session inactivity threshold MUST be 5 minutes. Activity resets the timer; inactivity of 5 continuous minutes ends the session.
- **FR-002**: User interactions that reset the idle timer MUST include: mouse clicks, keyboard input, and page navigation.
- **FR-003**: When a session expires due to inactivity, the user MUST be redirected to the unauthenticated home page (not an error page or blank screen).
- **FR-004**: When a session expires while an in-flight request is being made, the system MUST intercept the authentication failure and redirect to the home page rather than displaying a raw error.
- **FR-005**: The login and registration form labels MUST be visually aligned with their corresponding inputs, with no ambiguity about which label belongs to which field.
- **FR-006**: The login and registration forms MUST follow a consistent vertical layout: label above its input, adequate spacing between fields.
- **FR-007**: Each event card on the wedding dashboard MUST be clickable and navigate the user to the Events page for that wedding.
- **FR-008**: Clickable event cards MUST provide a hover state that signals interactivity.
- **FR-009**: The Wedding Summary page MUST be accessible from the wedding dashboard.
- **FR-010**: The Wedding Summary page MUST display all events for the wedding, each with: name, date/time, location, RSVP status totals (count per status), and any notes.
- **FR-011**: The Wedding Summary page MUST display all guests, each with: name, every event they are assigned to, their status for each event, and any notes written about them.
- **FR-012**: The Wedding Summary page MUST display all wedding-level notes in a dedicated section at the bottom.
- **FR-013**: The Wedding Summary page is read-only — no editing, creation, or deletion of data from this page.
- **FR-014**: The RSVP totals per event on the summary page MUST include a count for each status: newly added, invited, accepted, and declined.

### Key Entities

- **Session**: Represents the authenticated state of a user. Relevant attributes: time of last activity, idle threshold (5 minutes). Expired sessions must route users to the home page.
- **Wedding Summary**: A derived, read-only view aggregating all Events, Guests, Invitations, and Notes for a single Wedding. No new data is stored.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An actively-interacting user can use the application for any duration without experiencing a session timeout, verified by a 10-minute active-use session test.
- **SC-002**: A user who becomes completely idle reaches the home page within 10 seconds of the 5-minute idle threshold being crossed (5 minutes 10 seconds total idle time).
- **SC-003**: On both login and registration forms, every label is vertically aligned with its corresponding input at all tested viewport widths (375px, 768px, 1280px).
- **SC-004**: A user can reach the Events page from the wedding dashboard in one click (from an event card), down from two clicks previously.
- **SC-005**: The Wedding Summary page displays accurate RSVP totals for all events, verifiable by comparing the summary counts to the data shown on the Guests page.
- **SC-006**: The Wedding Summary page loads all data for a typical wedding (up to 10 events, 100 guests) in under 5 seconds.

---

## Assumptions

- "Activity" is defined as any user-initiated interaction (clicks, keystrokes, navigation). Background polling or auto-refresh do not count as activity.
- The access token lifetime remains short (managed internally); what changes is the idle detection layer that determines when to stop renewing the session.
- The summary page is a new route (e.g., `/weddings/:id/summary`) accessible via a button or link on the wedding dashboard.
- RSVP status totals on the summary page show all four statuses with their counts even if a count is zero.
- The summary page does not need printing or export functionality in this version.
- Form layout changes apply only to the login and registration forms; other forms in the app are out of scope.
- Dashboard event cards that are clickable should navigate to the Events page (not to a specific event detail within that page), since the application currently has an Events page that lists all events for a wedding.
