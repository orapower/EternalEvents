# Feature Specification: Bot Registration Prevention

**Feature Branch**: `004-bot-registration-prevention`

**Created**: 2026-06-24

**Status**: Draft

**Input**: User description: "I am concerned that bots will come and register phony accounts and gum up my database with irrelevant data. I want to prevent non-human users from creating user accounts."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Human User Completes Registration (Priority: P1)

A real person visits the registration page, fills in their name, email, and password, completes a bot-prevention challenge, and successfully creates an account.

**Why this priority**: This is the core flow. If the challenge is too difficult or broken, legitimate users are locked out entirely — making it the highest-risk change.

**Independent Test**: Open the registration form, complete the bot-prevention challenge correctly, submit the form, and verify the account is created and the user is logged in.

**Acceptance Scenarios**:

1. **Given** a visitor is on the registration page, **When** they complete the challenge and submit valid details, **Then** their account is created and they are logged in.
2. **Given** a visitor completes the challenge, **When** they submit the form with an already-registered email, **Then** the account-already-exists error is still shown (challenge does not suppress other validation errors).
3. **Given** a visitor has already passed the challenge, **When** the page is refreshed before submitting, **Then** they must complete the challenge again.

---

### User Story 2 — Bot or Automated Script Is Blocked (Priority: P1)

An automated script that does not complete the bot-prevention challenge submits the registration form and is rejected.

**Why this priority**: Equal priority to US1 — both sides of the same gate. The protection is only meaningful if bots are reliably stopped.

**Independent Test**: Submit a registration request without a valid challenge token (simulating a bot skipping the UI) and verify the server returns a rejection response with no account created.

**Acceptance Scenarios**:

1. **Given** a registration request is submitted without a completed challenge token, **When** the server receives the request, **Then** it returns an error and no account is created.
2. **Given** a registration request is submitted with a forged or expired challenge token, **When** the server receives the request, **Then** it returns an error and no account is created.
3. **Given** a bot rapidly replays a previously-used valid token, **When** the server receives the request, **Then** the token is rejected (tokens are single-use or time-limited).

---

### Edge Cases

- What happens when a user with a disability cannot complete a standard visual challenge? Bot-prevention must have an accessible alternative (e.g., audio challenge or a service that provides accessibility options by default).
- What happens when the challenge service is temporarily unavailable? Registration should fail closed (block submission) rather than fail open (allow all).
- What happens when a user takes a long time to fill out the form and the challenge token expires? They should receive a clear message asking them to complete the challenge again.
- What happens on mobile viewports? The challenge must render and function correctly on small screens.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The registration form MUST include a bot-prevention challenge that the user must complete before submitting.
- **FR-002**: The server MUST validate the challenge token on every registration request before creating an account.
- **FR-003**: Registration requests submitted without a valid, unexpired challenge token MUST be rejected with a clear error message.
- **FR-004**: Challenge tokens MUST be single-use or time-limited to prevent replay attacks.
- **FR-005**: The bot-prevention challenge MUST be accessible to users with visual impairments (audio alternative or equivalent).
- **FR-006**: If the challenge verification service is unavailable, registration MUST fail with a user-facing error rather than proceeding without verification.
- **FR-007**: The challenge MUST be presented only on the registration form; the login form is out of scope.
- **FR-008**: On challenge failure or token expiry, the user MUST be prompted to retry the challenge without losing their other form input (name, email).

### Key Entities

- **Challenge Token**: A short-lived credential issued when a user successfully solves the bot-prevention challenge. Submitted alongside registration form data and verified server-side before account creation proceeds.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A legitimate human user can complete registration in under 3 minutes including the bot-prevention challenge.
- **SC-002**: Registration requests submitted without a valid challenge token are rejected 100% of the time.
- **SC-003**: The bot-prevention challenge is completable on both desktop and mobile viewports without horizontal scrolling or layout breakage.
- **SC-004**: Users receive a clear, actionable error message when their challenge token is missing, invalid, or expired.
- **SC-005**: Zero new accounts are created via automated requests that bypass the challenge UI.

## Assumptions

- The bot-prevention challenge will use a well-established third-party service (e.g., Google reCAPTCHA v3 or hCaptcha) rather than a custom challenge, as these provide the best balance of security and accessibility out of the box.
- The challenge is applied only to new account registration, not to login or any other form on the site.
- Existing registered users are not affected; this change only gates the creation of new accounts.
- The application is publicly accessible on the internet, making bot protection necessary (as opposed to an internal-only tool behind a VPN).
- The third-party challenge service may use cookies or fingerprinting; this is acceptable given the security context.
