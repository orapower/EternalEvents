# Feature Specification: Eternal Events — Wedding Event Planner

**Feature Branch**: `001-eternal-events`

**Created**: 2026-06-23

**Status**: Draft

**Input**: User description: "Develop Eternal Events, a wedding event planner..."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Wedding & Event Setup (Priority: P1)

A newly registered wedding couple logs in for the first time and creates their wedding with key details. They then create the events for their wedding day (e.g., ceremony, cocktail hour, reception dinner).

**Why this priority**: Without a wedding and its events no other feature is usable. This is the foundational entry point for all couples.

**Independent Test**: Can be fully tested by registering an account, creating a wedding, adding events, and verifying all data persists and is editable.

**Acceptance Scenarios**:

1. **Given** a logged-in user with no weddings, **When** they create a new wedding with a name and date, **Then** the wedding appears in their wedding list and they are taken to the wedding detail page.
2. **Given** a user viewing their wedding, **When** they add a new event with a name, date/time, and location, **Then** the event appears in the wedding's event list.
3. **Given** a user viewing their wedding, **When** they edit the wedding name or date, **Then** changes are saved and reflected immediately.
4. **Given** a user viewing an event, **When** they edit event details, **Then** changes are saved and reflected immediately.

---

### User Story 2 - Guest List & Drag-and-Drop Assignment (Priority: P1)

The couple builds their guest list and assigns guests to specific events using a drag-and-drop interface. They can approach this two ways: from the Guests page (drag events onto a guest) or from the Events page (drag guests onto an event). They can also add new guests on the fly during assignment without leaving the page.

**Why this priority**: Guest assignment is the primary day-to-day workflow for couples and the central value proposition of the app.

**Independent Test**: Can be fully tested by adding guests, navigating to both the Guests and Events pages, and performing drag-and-drop assignments. Verify assignments persist and appear consistently on both pages.

**Acceptance Scenarios**:

1. **Given** a user on the Guests page, **When** they drag an event card onto a guest row, **Then** the guest is assigned to that event and the assignment is reflected immediately.
2. **Given** a user on the Events page, **When** they drag a guest card onto an event, **Then** the guest is added to that event and the assignment is reflected immediately.
3. **Given** a user performing drag-and-drop assignment, **When** they use the inline "Add new guest" action, **Then** a quick-add form appears, the guest is created and saved, and they can immediately continue assigning without navigating away.
4. **Given** a guest already assigned to an event, **When** the same assignment is attempted via drag-and-drop, **Then** the system prevents the duplicate and shows clear visual feedback that the guest is already assigned.
5. **Given** a user on the Guests page, **When** they remove an event assignment from a guest, **Then** the guest is unassigned from that event without removing the guest from the guest list.

---

### User Story 3 - Invitation Status Management (Priority: P1)

The couple tracks the status of each guest's invitation per event. They can see at a glance which guests have accepted, declined, or not yet responded, and can update statuses inline without navigating away.

**Why this priority**: Status tracking is the core reporting need. Couples check this frequently as they finalize headcounts.

**Independent Test**: Can be fully tested by assigning guests to events, viewing the guest list, changing statuses for each guest-event pairing, and verifying the event dashboard reflects updated counts.

**Acceptance Scenarios**:

1. **Given** a guest is assigned to an event, **When** the assignment is first created, **Then** the invitation status is automatically set to "Newly Added."
2. **Given** a user viewing the guest list, **When** they change a guest's status for a specific event, **Then** the change saves immediately without requiring a page reload or separate save action.
3. **Given** a user viewing the wedding dashboard, **When** invitation statuses have been updated, **Then** each event shows correct counts for: Newly Added, Invited, Accepted, and Declined guests.
4. **Given** a guest has "Accepted" status for an event, **When** the couple changes it to "Declined," **Then** the change saves and the dashboard counts update accordingly (statuses are freely selectable in any order).

---

### User Story 4 - Home Page & Authentication (Priority: P1)

Unauthenticated visitors see a marketing landing page with information about Eternal Events and a registration call-to-action. Authenticated users bypass the landing page and go directly to their relevant content.

**Why this priority**: Without authentication and onboarding, no user can access any feature.

**Independent Test**: Can be tested by visiting the home page without logging in (verifying landing page content), registering, logging in (verifying redirect behavior), and logging out (verifying return to landing page).

**Acceptance Scenarios**:

1. **Given** an unauthenticated visitor, **When** they land on the home page, **Then** they see application information and clear options to register or log in.
2. **Given** an unauthenticated visitor, **When** they successfully register and verify their account, **Then** they are logged in and directed to create their first wedding.
3. **Given** an authenticated user with multiple weddings, **When** they log in or visit the home page, **Then** they are taken to their wedding list.
4. **Given** an authenticated user with exactly one wedding, **When** they log in or visit the home page, **Then** they are taken directly to that wedding's detail and status dashboard.

---

### User Story 5 - Rich Text Notes (Priority: P2)

Any user associated with a wedding can add rich text notes to weddings, events, and guests. Notes are automatically date-and-time stamped and attributed to their author.

**Why this priority**: Notes support the planning workflow throughout but are not required for core guest management functionality.

**Independent Test**: Can be tested by adding notes to a wedding, an event, and a guest, then verifying timestamps, author attribution, and persistence across sessions.

**Acceptance Scenarios**:

1. **Given** a user viewing a wedding, event, or guest, **When** they add a rich text note and save it, **Then** the note appears with the author's name and a datetime stamp.
2. **Given** a record with multiple notes, **When** a user views the record, **Then** all notes are displayed in reverse-chronological order (newest first).
3. **Given** two users editing the same wedding, **When** one adds a note, **Then** the other user can read it when they view the same record.
4. **Given** a note author viewing their own note, **When** they edit and save it, **Then** an "edited" indicator with the edit timestamp is shown alongside the original creation timestamp.

---

### User Story 6 - Multi-User Wedding Collaboration (Priority: P2)

Multiple users can be granted editor access to the same wedding. A wedding owner invites collaborators by email. All authorized editors can manage guests, events, statuses, and notes.

**Why this priority**: Most couples will use the app as a pair (two partners), making this near-universal, but the app is still useful to a single user without it.

**Independent Test**: Can be tested by creating a wedding as User A, adding User B as a collaborator, logging in as User B, and confirming full edit access to guests, events, and notes for the shared wedding.

**Acceptance Scenarios**:

1. **Given** a wedding owner viewing wedding settings, **When** they add another registered user by their email address, **Then** that user is granted editor access to the wedding.
2. **Given** a user who has been added as a collaborator, **When** they log in, **Then** the shared wedding appears in their wedding list.
3. **Given** two editors working on the same wedding, **When** one makes a change, **Then** the other sees the updated data on their next page load or navigation.

---

### User Story 7 - Admin Management (Priority: P3)

Application administrators can view and manage all weddings, events, guests, and users system-wide. Admins have full edit access across all weddings regardless of per-wedding user assignments.

**Why this priority**: Admin functionality is operational support infrastructure, not a primary user-facing feature. Core functionality must be stable before admin tooling is needed.

**Independent Test**: Can be tested by logging in as an admin, navigating to a wedding created by a non-admin user, and verifying the ability to edit events, guests, and statuses.

**Acceptance Scenarios**:

1. **Given** an admin user, **When** they navigate to the admin area, **Then** they see a list of all weddings with name, date, associated editors, and total guest count.
2. **Given** an admin viewing any wedding, **When** they attempt to edit events, guests, or statuses, **Then** they have full edit access.
3. **Given** an admin, **When** they view the user management area, **Then** they can see all registered users and their wedding assignments.

---

### Edge Cases

- What happens when a guest is removed from the guest list while still assigned to events? All guest-event assignments for that guest must be removed automatically.
- Can a wedding have zero events? Yes — couples may create a wedding before planning events.
- Can a guest be added to the guest list without being assigned to any event? Yes — couples may add guests before deciding which events to invite them to.
- What happens if a couple attempts to add a collaborator email that is not yet registered? The system should inform them the user was not found and prompt to re-enter.
- What happens when a user who is the sole editor of a wedding is removed from the app by an admin? The wedding must remain accessible to admins and can be reassigned.

---

## Requirements *(mandatory)*

### Functional Requirements

**Wedding Management**

- **FR-001**: System MUST allow authenticated users to create a new wedding with a name and date.
- **FR-002**: System MUST allow wedding editors to update any wedding detail (name, date, and any other wedding-level attributes).
- **FR-003**: System MUST display a wedding status dashboard showing each event with guest counts broken down by invitation status (Newly Added, Invited, Accepted, Declined).
- **FR-004**: System MUST route authenticated users with exactly one wedding directly to that wedding's detail and dashboard; users with multiple weddings MUST see a wedding list first.
- **FR-005**: System MUST allow authenticated users to create multiple weddings (multi-wedding support).

**Event Management**

- **FR-006**: System MUST allow wedding editors to create one or more events within a wedding, each with a name, date/time, and location.
- **FR-007**: System MUST allow wedding editors to edit or delete events.

**Guest Management**

- **FR-008**: System MUST allow wedding editors to add guests to a wedding's guest list with at minimum a name.
- **FR-009**: System MUST allow wedding editors to edit or remove guests.
- **FR-010**: System MUST provide a Guests page listing all guests for the wedding with their assigned events and invitation status per event.
- **FR-011**: System MUST allow guests to be assigned to events via drag-and-drop from the Guests page (drag an event onto a guest).
- **FR-012**: System MUST allow guests to be assigned to events via drag-and-drop from the Events page (drag a guest onto an event).
- **FR-013**: System MUST allow wedding editors to add a new guest inline during the drag-and-drop assignment workflow without navigating away from the current page.
- **FR-014**: System MUST prevent duplicate guest-event assignments and provide clear visual feedback when a duplicate assignment is attempted.
- **FR-015**: System MUST allow wedding editors to remove a guest from a specific event without removing the guest from the wedding's guest list.

**Invitation Status**

- **FR-016**: System MUST automatically assign "Newly Added" status to a guest-event pairing when the assignment is first created.
- **FR-017**: System MUST allow wedding editors to change a guest's invitation status for any event to any of the four statuses (Newly Added, Invited, Accepted, Declined) at any time without enforcing a sequential progression.
- **FR-018**: System MUST support inline status changes from the guest list view without requiring navigation to a separate detail page.

**Notes**

- **FR-019**: System MUST allow any wedding editor to add rich text notes to weddings, events, and guests.
- **FR-020**: System MUST automatically record the author and creation datetime for every note.
- **FR-021**: System MUST display notes in reverse-chronological order (newest first).
- **FR-022**: System MUST allow a note's author to edit their own notes; edited notes MUST display an "edited" indicator alongside both the original creation timestamp and the edit timestamp.
- **FR-023**: System MUST restrict note editing to the original author only; other wedding editors can read but not edit another person's notes.

**Authentication & User Management**

- **FR-024**: System MUST show unauthenticated visitors a landing page with application information and prominent registration and login options.
- **FR-025**: System MUST allow new users to register via email and password.
- **FR-026**: System MUST allow wedding editors to grant edit access to other registered users by entering their email address.
- **FR-027**: System MUST allow a single user account to be associated with multiple weddings.

**Admin**

- **FR-028**: System MUST provide an admin role with the ability to view and edit all weddings, events, guests, invitation statuses, and user accounts system-wide.
- **FR-029**: System MUST display a list of all weddings to admin users, including wedding name, date, editor names, and total guest count.

**Responsive Design**

- **FR-030**: All pages and workflows MUST be fully usable on screen sizes ranging from small phones (320px wide) through tablets to full desktop displays.
- **FR-031**: The drag-and-drop guest assignment workflow MUST provide an equivalent touch-friendly interaction on mobile and tablet devices where a traditional mouse drag is not available.
- **FR-032**: Navigation, forms, status controls, and data tables MUST adapt their layout at appropriate breakpoints to remain readable and operable without horizontal scrolling on any supported screen size.

### Key Entities

- **Wedding**: Top-level planning container. Attributes: name, date. Has many Events, Guests, Notes, and associated Users (editors).
- **Event**: An occasion within a wedding (e.g., ceremony, reception). Attributes: name, date/time, location. Belongs to a Wedding. Has many Invitations and Notes.
- **Guest**: A person invited to the wedding. Attributes: name, optional contact info. Belongs to a Wedding. Has many Invitations and Notes.
- **Invitation**: The association between a Guest and an Event. Attributes: status (Newly Added | Invited | Accepted | Declined). Auto-timestamps: created at, last updated at.
- **Note**: Rich text entry attached to a Wedding, Event, or Guest. Attributes: body (rich text), author (User), created datetime. Optional: last edited datetime, "edited" flag.
- **User**: An account holder. Attributes: name, email, password (hashed), role (editor | admin). May be associated with many Weddings.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A couple can complete initial setup — creating a wedding, adding 3 events, and adding 10 guests with event assignments — in under 15 minutes on first use with no documentation or assistance.
- **SC-002**: Guest invitation status changes are saved and reflected on the wedding dashboard within 2 seconds of the user making the change.
- **SC-003**: The drag-and-drop guest assignment workflow requires no more than 3 user interactions (pick up, drag, drop) to assign a guest to an event.
- **SC-004**: All primary workflows (wedding setup, guest assignment, status update) are reachable within 2 navigation steps from the wedding home view.
- **SC-005**: The wedding dashboard accurately reflects up-to-date guest counts for all four invitation statuses across all events at all times.
- **SC-006**: 90% of new users successfully create a wedding and add their first guest without external help, as measured by task completion in usability testing.
- **SC-007**: All primary workflows — wedding setup, guest assignment, status update — are fully completable on a mobile phone without horizontal scrolling or zooming required.

---

## Assumptions

- Guest tracking is managed manually by the couple. The system does NOT send emails or digital invitations to guests; status updates are entered by the couple based on real-world RSVPs received outside the application.
- The application is a responsive web application; no native mobile app is required for this version. The web app MUST be fully functional on mobile and tablet browsers.
- User registration uses email and password. Social login (Google, Apple, etc.) is out of scope for the initial version.
- "Rich text" for notes supports: bold, italic, underline, bullet lists, numbered lists, and headings. Embedded images, tables, and advanced formatting are out of scope initially.
- Wedding owners manage collaborator access; there is no separate request-access workflow for collaborators.
- A guest is scoped to a single wedding. The same real-world person attending multiple weddings must be added as a separate guest to each wedding.
- The "admin" role is assigned by a system operator through a privileged setup process; there is no self-serve admin registration flow.
- All datetimes are stored in UTC and displayed in the user's local browser timezone.
- The application supports a reasonable scale for wedding planning: hundreds of guests per wedding and dozens of events per wedding.
