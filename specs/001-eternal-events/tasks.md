---
description: "Task list for Eternal Events — Wedding Event Planner"
---

# Tasks: Eternal Events — Wedding Event Planner

**Input**: Design documents from `specs/001-eternal-events/`

**Prerequisites**: [plan.md](plan.md) ✅ | [spec.md](spec.md) ✅ | [data-model.md](data-model.md) ✅ | [contracts/](contracts/) ✅ | [research.md](research.md) ✅ | [quickstart.md](quickstart.md) ✅

**Tests**: TDD is **NON-NEGOTIABLE** per the WEP Constitution (Principle I). Contract tests are written before every backend endpoint. Component tests are written before every interactive frontend component. Tests must fail before implementation begins.

**Implementation order note**: User Story 4 (Authentication) is implemented before US1–US3 because authentication is a prerequisite for all other workflows. The priority order from spec.md (P1 stories first) is preserved within each tier.

**Organization**: Tasks are grouped by phase. Foundational work (database, Express wiring, frontend scaffold) is in Phase 2 and blocks all user story phases. User story phases can proceed independently once Phase 2 is complete.

---

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel with other [P] tasks in the same phase (different files, no blocking dependency)
- **[Story]**: Which user story this task belongs to (US1–US7)
- Include exact file paths in all descriptions
- TDD rule: within each story, tests MUST appear before the implementation tasks they cover

---

## Phase 1: Setup

**Purpose**: Both packages exist, TypeScript compiles, dev servers start, databases created.

- [ ] T001 Create `backend/` directory with `backend/package.json` listing all backend dependencies from [plan.md → Technical Context](plan.md)
- [ ] T002 Create `frontend/` directory with `frontend/package.json` listing all frontend dependencies from [plan.md → Technical Context](plan.md)
- [ ] T003 [P] Create `backend/tsconfig.json` (`target: ES2022`, `module: CommonJS`, `outDir: ./dist`, `rootDir: ./src`, `strict: true`)
- [ ] T004 [P] Create `frontend/tsconfig.json` (`target: ES2020`, `module: ESNext`, `jsx: react-jsx`, `strict: true`) and `frontend/vite.config.ts`
- [ ] T005 Create `backend/app.js` — one-liner Passenger entry point: `require('./dist/app')`
- [ ] T006 Create `.env.example` with all required variables: `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `NODE_ENV`, `PORT`, `FRONTEND_ORIGIN`
- [ ] T007 Create `backend/.env` and `frontend/.env` from `.env.example` with local dev values per [quickstart.md → Configure environment](quickstart.md)
- [ ] T008 Create PostgreSQL databases `eternal_events_dev` and `eternal_events_test` per [quickstart.md → Create databases](quickstart.md)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database layer, Express middleware stack, and frontend scaffold must all be complete before any user story implementation can begin.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete and `npm run dev` starts cleanly in both packages.

### Backend — Database Layer

- [ ] T009 Create `backend/config/database.js` — Sequelize CLI config reading `DATABASE_URL` / `DATABASE_URL_TEST` from env per [plan.md → Key Patterns](plan.md)
- [ ] T010 Create `backend/src/db/index.ts` — Sequelize instance, model loader, association runner per [plan.md → Key Patterns](plan.md)
- [ ] T011 [P] Create `backend/src/db/models/User.ts` — typed Sequelize model with `UserRole` enum per [data-model.md → users](data-model.md)
- [ ] T012 [P] Create `backend/src/db/models/Wedding.ts` — typed model with `description: string | null` per [data-model.md → weddings](data-model.md)
- [ ] T013 [P] Create `backend/src/db/models/WeddingUser.ts` — join table model with `isOwner` boolean per [data-model.md → wedding_users](data-model.md)
- [ ] T014 [P] Create `backend/src/db/models/Event.ts` — typed model with `eventDatetime` per [data-model.md → events](data-model.md)
- [ ] T015 [P] Create `backend/src/db/models/Guest.ts` — typed model with `InvitedBy` enum (`bride` | `groom`) per [data-model.md → guests](data-model.md)
- [ ] T016 [P] Create `backend/src/db/models/Invitation.ts` — typed model with `InvitationStatus` enum and unique index on `(guest_id, event_id)` per [data-model.md → invitations](data-model.md)
- [ ] T017 [P] Create `backend/src/db/models/Note.ts` — typed polymorphic model with `NotableType` enum and composite index on `(notable_type, notable_id)` per [data-model.md → notes](data-model.md)
- [ ] T018 Create migration `YYYYMMDDHHMMSS-create-users.js` in `backend/migrations/` per [data-model.md → users](data-model.md)
- [ ] T019 Create migration `YYYYMMDDHHMMSS-create-weddings.js` in `backend/migrations/` per [data-model.md → weddings](data-model.md)
- [ ] T020 Create migration `YYYYMMDDHHMMSS-create-wedding-users.js` with FK constraints in `backend/migrations/` per [data-model.md → wedding_users](data-model.md)
- [ ] T021 Create migration `YYYYMMDDHHMMSS-create-events.js` with FK cascade to weddings in `backend/migrations/` per [data-model.md → events](data-model.md)
- [ ] T022 Create migration `YYYYMMDDHHMMSS-create-guests.js` with FK cascade to weddings in `backend/migrations/` per [data-model.md → guests](data-model.md)
- [ ] T023 Create migration `YYYYMMDDHHMMSS-create-invitations.js` with FK cascades and unique constraint `(guest_id, event_id)` in `backend/migrations/` per [data-model.md → invitations](data-model.md)
- [ ] T024 Create migration `YYYYMMDDHHMMSS-create-notes.js` with composite index on `(notable_type, notable_id)` in `backend/migrations/` per [data-model.md → notes](data-model.md)
- [ ] T025 Run `npx sequelize-cli db:migrate` against both `eternal_events_dev` and `eternal_events_test` — confirm all 7 migrations apply cleanly

### Backend — Express Foundation

- [ ] T026 Create `backend/src/types/index.ts` — `AuthRequest` interface extending Express `Request` with `user: User`
- [ ] T027 Create `backend/src/middleware/authenticate.ts` — verify JWT from `token` httpOnly cookie; attach decoded user to `req.user`; return `401 UNAUTHORIZED` if missing or invalid per [contracts/overview.md](contracts/overview.md)
- [ ] T028 Create `backend/src/middleware/authorize.ts` — `requireWeddingEditor(weddingId)` factory (checks `wedding_users`); `requireAdmin()` factory (checks `user.role === 'admin'`); return `403 FORBIDDEN` on failure per [contracts/overview.md](contracts/overview.md)
- [ ] T029 Create `backend/src/middleware/validate.ts` — collect `validationResult` errors from express-validator and return `400 VALIDATION_ERROR` envelope per [contracts/overview.md → Standard Error Codes](contracts/overview.md)
- [ ] T030 Create `backend/src/app.ts` — wire helmet, cors, cookie-parser, compression, JSON body parser, all route mounts (stubs), and SPA catch-all serving `backend/public/index.html` per [plan.md → Key Patterns → app.ts](plan.md)
- [ ] T031 Configure Jest with ts-jest in `backend/jest.config.ts`; create `backend/tests/setup.ts` global setup that runs `sequelize-cli db:migrate` against `eternal_events_test` before the suite

### Frontend — Scaffold

- [ ] T032 Init Vite + React 18 + TypeScript in `frontend/` — verify `npm run dev` starts on port 5173
- [ ] T033 Install and configure React Router v6 in `frontend/` — create route skeleton in `frontend/src/main.tsx` with placeholder routes for all pages in [plan.md → Project Structure → frontend/src/pages/](plan.md)
- [ ] T034 Create `frontend/src/types/index.ts` — TypeScript interfaces for `Wedding`, `Event`, `Guest`, `Invitation`, `Note`, `User`, `DashboardEvent` mirroring JSON shapes from [contracts/overview.md](contracts/overview.md) and each resource contract
- [ ] T035 Create `frontend/src/services/api.ts` — typed fetch wrapper reading `VITE_API_BASE_URL` from env; handles response envelope `{ data }` unwrapping and `{ error }` throwing; includes `credentials: 'include'` for cookie auth per [contracts/overview.md](contracts/overview.md)
- [ ] T036 [P] Create `frontend/src/context/AuthContext.tsx` — stores authenticated `User | null`, exposes `login()`, `logout()`, `register()` wired to `api.ts`
- [ ] T037 [P] Create `frontend/src/context/WeddingContext.tsx` — stores current `Wedding | null` and its `events`, exposes setter; consumed by dashboard and guest/event pages
- [ ] T038 Create `frontend/src/hooks/useAuth.ts` — convenience hook wrapping `AuthContext`
- [ ] T039 Create `frontend/src/hooks/useWedding.ts` — fetches and caches current wedding data; exposes `reload()` for post-mutation refresh
- [ ] T040 Create `frontend/src/components/shared/LoadingSpinner.tsx` and `frontend/src/components/shared/ErrorMessage.tsx`

**Checkpoint**: `npm run dev` starts cleanly in both packages. All models load. All migrations apply. TypeScript compiles without errors (`tsc --noEmit` in backend).

---

## Phase 3: User Story 4 — Home Page & Authentication (Priority: P1)

**Goal**: Unauthenticated visitors see the landing page; authenticated users are routed correctly; register, login, logout all work.

**Independent Test**: Register a new account, log in, verify redirect to wedding creation, log out, verify return to landing page. See [quickstart.md → Scenario 4](quickstart.md).

### Contract Tests (write first — must fail before T043)

- [ ] T041 Write `backend/tests/contract/auth.test.ts` — Supertest tests for all 5 auth endpoints per [contracts/auth.md](contracts/auth.md): `POST /api/auth/register` (201 + cookie set), `POST /api/auth/login` (200 + cookie), invalid login (401), `GET /api/auth/me` (200 authenticated, 401 unauthenticated), `POST /api/auth/logout` (204 + cookie cleared), `POST /api/auth/refresh` (200 new token cookie)

### Backend Implementation

- [ ] T042 [P] Create `backend/src/routes/auth.ts` — mount register, login, logout, refresh, me routes with express-validator rules matching [contracts/auth.md](contracts/auth.md)
- [ ] T043 Create `backend/src/controllers/authController.ts` — implement register (bcrypt hash, JWT issue), login (compare hash, JWT issue), logout (clear cookies), refresh (verify refresh token, issue new access token), me (return `req.user`) per [contracts/auth.md](contracts/auth.md); apply rate limiting to register and login

### Frontend Implementation

- [ ] T044 [US4] Create `frontend/src/pages/HomePage.tsx` — marketing landing page for unauthenticated users with Register and Log In CTAs; authenticated users redirect to `/weddings` (or `/weddings/:id` if single wedding) per [spec.md → US4 acceptance scenarios](spec.md)
- [ ] T045 [US4] Write component test for `frontend/src/components/auth/LoginForm.tsx` — renders form, submits credentials, shows error on 401
- [ ] T046 [US4] Create `frontend/src/components/auth/LoginForm.tsx` — email + password form, calls `AuthContext.login()`, shows field errors per [contracts/auth.md](contracts/auth.md)
- [ ] T047 [US4] Write component test for `frontend/src/components/auth/RegisterForm.tsx` — renders form, validates fields, submits
- [ ] T048 [US4] Create `frontend/src/components/auth/RegisterForm.tsx` — name + email + password form, calls `AuthContext.register()`, shows validation errors per [contracts/auth.md](contracts/auth.md)
- [ ] T049 [US4] Create `frontend/src/components/shared/ProtectedRoute.tsx` — wraps routes; redirects unauthenticated users to `/`
- [ ] T050 [US4] Wire auth routes into `frontend/src/main.tsx` — `/` (HomePage, public), `/login` (LoginForm, public), `/register` (RegisterForm, public), all others wrapped in ProtectedRoute
- [ ] T051 [US4] Implement post-login routing in `AuthContext.tsx` — after successful login, fetch `GET /api/weddings`; if one result navigate to `/weddings/:id`, if multiple navigate to `/weddings` per [spec.md → US4](spec.md)

**Checkpoint**: Register, login, logout work. Routing to single vs. multiple wedding views works. Non-authenticated users cannot access protected pages.

---

## Phase 4: User Story 1 — Wedding & Event Setup (Priority: P1)

**Goal**: Couples can create a wedding, add events, edit both, and see the dashboard with per-event guest counts.

**Independent Test**: Create wedding → add 2 events → verify dashboard shows both events with 0 counts → edit wedding name → confirm persistence. See [quickstart.md → Scenario 1](quickstart.md).

### Contract Tests (write first — must fail before T054)

- [ ] T052 Write `backend/tests/contract/weddings.test.ts` — Supertest tests for all wedding endpoints per [contracts/weddings.md](contracts/weddings.md): GET list (200, empty array), POST (201 with `description`), GET single (200 with `editors`), PUT (200 updated), DELETE (204, then 404), GET dashboard (200 with counts array), POST /users (200 collaborator added), DELETE /users/:id (204)
- [ ] T053 Write `backend/tests/contract/events.test.ts` — Supertest tests for all event endpoints per [contracts/events.md](contracts/events.md): GET list (200 ordered by datetime), POST (201), GET single (200 with invitations), PUT (200), DELETE (204)

### Backend Implementation

- [ ] T054 [P] Create `backend/src/routes/weddings.ts` — mount all wedding routes with `authenticate` + `requireWeddingEditor` middleware per [contracts/weddings.md](contracts/weddings.md)
- [ ] T055 Create `backend/src/controllers/weddingsController.ts` — implement all CRUD, dashboard aggregate query (`GROUP BY event_id, status` on invitations), and collaborator add/remove per [contracts/weddings.md](contracts/weddings.md) and [data-model.md → invitations → Derived data](data-model.md)
- [ ] T056 [P] Create `backend/src/routes/events.ts` — mount all event routes scoped under `/api/weddings/:weddingId/events` per [contracts/events.md](contracts/events.md)
- [ ] T057 Create `backend/src/controllers/eventsController.ts` — implement CRUD; verify event belongs to the requested weddingId before any mutation per [contracts/events.md](contracts/events.md)

### Frontend Implementation

- [ ] T058 [US1] Write component test for `frontend/src/components/wedding/WeddingForm.tsx` — renders create/edit form, validates required fields, submits
- [ ] T059 [US1] Create `frontend/src/components/wedding/WeddingForm.tsx` — name, date, description fields; calls `POST /api/weddings` or `PUT /api/weddings/:id` per [contracts/weddings.md](contracts/weddings.md)
- [ ] T060 [US1] Write component test for `frontend/src/components/events/EventForm.tsx` — renders form, validates datetime format
- [ ] T061 [US1] Create `frontend/src/components/events/EventForm.tsx` — name, datetime, location fields; calls `POST` or `PUT` events endpoint per [contracts/events.md](contracts/events.md)
- [ ] T062 [US1] Create `frontend/src/pages/WeddingsPage.tsx` — lists all weddings from `GET /api/weddings`; navigates to single wedding or shows WeddingForm to create new per [contracts/weddings.md](contracts/weddings.md)
- [ ] T063 [US1] Create `frontend/src/components/wedding/Dashboard.tsx` — renders per-event status count tiles (Newly Added, Invited, Accepted, Declined) from `GET /api/weddings/:id/dashboard` per [contracts/weddings.md → dashboard endpoint](contracts/weddings.md)
- [ ] T064 [US1] Create `frontend/src/pages/WeddingDashboardPage.tsx` — wedding name/date/description header, Dashboard component, event list with add/edit controls, navigation to Guests and Events pages
- [ ] T065 [US1] Update `useWedding.ts` to load wedding detail + dashboard data; expose `reloadDashboard()` for post-status-change refresh

**Checkpoint**: Create wedding → add events → dashboard shows counts. Wedding and event names persist across refresh.

---

## Phase 5: User Story 2 — Guest List & Drag-and-Drop Assignment (Priority: P1)

**Goal**: Couples can add guests, assign them to events via drag-and-drop from both the Guests page and Events page, and add guests inline during the assignment workflow.

**Independent Test**: Add 3 guests → drag event onto guest (Guests page) → drag guest onto event (Events page) → add guest inline during drag → verify duplicate prevention. See [quickstart.md → Scenario 2](quickstart.md).

### Contract Tests (write first — must fail before T068)

- [ ] T066 Write `backend/tests/contract/guests.test.ts` — Supertest tests for all guest endpoints per [contracts/guests.md](contracts/guests.md): GET list with pagination (200 includes `invitedBy`, `invitations`), POST (201 with required `invitedBy`), GET single (200), PUT (200 updates `invitedBy`), DELETE (204 cascades invitations)
- [ ] T067 Write `backend/tests/contract/invitations.test.ts` — Supertest tests per [contracts/invitations.md](contracts/invitations.md): POST assign (201 status=newly_added), duplicate POST (409), PUT status update (200), DELETE remove (204 guest remains), GET /api/weddings/:id/invitations with filters

### Backend Implementation

- [ ] T068 [P] Create `backend/src/routes/guests.ts` — mount guest CRUD routes scoped under `/api/weddings/:weddingId/guests` per [contracts/guests.md](contracts/guests.md)
- [ ] T069 Create `backend/src/controllers/guestsController.ts` — implement CRUD with pagination; validate `invitedBy` enum; validate `contactEmail` format if present per [contracts/guests.md](contracts/guests.md) and [data-model.md → guests](data-model.md)
- [ ] T070 [P] Create `backend/src/routes/invitations.ts` — mount assignment routes and `GET /api/weddings/:weddingId/invitations` per [contracts/invitations.md](contracts/invitations.md)
- [ ] T071 Create `backend/src/controllers/invitationsController.ts` — verify guest and event belong to same wedding before create; default status to `newly_added`; return 409 on duplicate; support status filter on list per [contracts/invitations.md](contracts/invitations.md) and [data-model.md → invitations](data-model.md)

### Frontend Implementation

- [ ] T072 [US2] Install `@dnd-kit/core` and `@dnd-kit/sortable` in `frontend/`
- [ ] T073 [US2] Create `frontend/src/hooks/useDragDrop.ts` — dnd-kit `DndContext` handlers for event-onto-guest and guest-onto-event drop operations; calls `POST /api/invitations` on successful drop; handles 409 silently with visual feedback per [research.md → Drag and Drop](research.md)
- [ ] T074 [US2] Create `frontend/src/components/shared/DragLayer.tsx` — dnd-kit `DragOverlay` for custom drag preview rendering
- [ ] T075 [US2] Write component test for `frontend/src/components/guests/GuestForm.tsx` — validates name and `invitedBy` required fields, submits
- [ ] T076 [US2] Create `frontend/src/components/guests/GuestForm.tsx` — name, contactEmail, contactPhone, `invitedBy` (bride/groom selector) fields per [contracts/guests.md](contracts/guests.md)
- [ ] T077 [US2] Create `frontend/src/components/guests/GuestEventBadge.tsx` — chip showing event name + status color; draggable event target for the Guests page; includes remove (×) control to DELETE invitation
- [ ] T078 [US2] Create `frontend/src/components/guests/GuestRow.tsx` — guest name, event badges, inline quick-add guest form trigger; acts as drop zone for event chips
- [ ] T079 [US2] Create `frontend/src/pages/GuestsPage.tsx` — lists all guests via `GET /api/weddings/:id/guests`; DndContext wrapping guest rows as drop targets; event chips as draggables; inline "Add guest" without page navigation per [spec.md → US2](spec.md) and [contracts/guests.md](contracts/guests.md)
- [ ] T080 [US2] Create `frontend/src/components/events/EventGuestList.tsx` — lists guests assigned to an event; each guest row acts as a draggable; event column is a drop zone for guest chips
- [ ] T081 [US2] Create `frontend/src/pages/EventsPage.tsx` — lists all events as columns via `GET /api/weddings/:id/events`; guest chips as draggables; event columns as drop zones; calls `POST /api/invitations` on drop per [spec.md → US2](spec.md) and [contracts/events.md](contracts/events.md)

**Checkpoint**: Guests can be added, assigned to events via drag-and-drop from both pages. Duplicate prevention shows visual feedback. Inline guest add works without page navigation. All assignments persist.

---

## Phase 6: User Story 3 — Invitation Status Management (Priority: P1)

**Goal**: Couples can change invitation status inline from the guest list; changes save immediately; the wedding dashboard reflects updated counts.

**Independent Test**: Change status for several guest-event pairs; navigate to dashboard; verify counts match. See [quickstart.md → Scenario 3](quickstart.md).

*Note*: Invitation backend endpoints (PATCH status) are already implemented in Phase 5. This phase is entirely frontend.

- [ ] T082 [US3] Write component test for `frontend/src/components/invitations/StatusBadge.tsx` — renders correct color per status value
- [ ] T083 [US3] Create `frontend/src/components/invitations/StatusBadge.tsx` — colored chip for `newly_added` | `invited` | `accepted` | `declined` per [spec.md → invitation statuses](spec.md)
- [ ] T084 [US3] Write component test for `frontend/src/components/invitations/StatusPicker.tsx` — renders all 4 options, calls PATCH immediately on selection (no save button)
- [ ] T085 [US3] Create `frontend/src/components/invitations/StatusPicker.tsx` — dropdown/toggle showing all 4 statuses; on change calls `PUT /api/invitations/:id` immediately; optimistic UI update per [contracts/invitations.md](contracts/invitations.md) and [spec.md → FR-017, FR-018](spec.md)
- [ ] T086 [US3] Wire `StatusPicker` into `GuestEventBadge.tsx` — replace static status chip with interactive `StatusPicker`
- [ ] T087 [US3] After status change, call `reloadDashboard()` from `useWedding.ts` to keep `WeddingDashboardPage.tsx` counts accurate

**Checkpoint**: Status changes from the guest list are immediate (no save button). Dashboard counts are always accurate after status changes.

---

## Phase 7: User Story 5 — Rich Text Notes (Priority: P2)

**Goal**: Wedding editors can add rich text notes (bold, italic, bullet lists, headings) to weddings, events, and guests. Notes show author name and datetime stamp; edited notes show an "edited" indicator.

**Independent Test**: Add a formatted note to a wedding, event, and guest; verify timestamps and author; edit a note; verify "edited" label appears. See [quickstart.md → Scenario 5](quickstart.md).

### Contract Tests (write first — must fail before T090)

- [ ] T088 Write `backend/tests/contract/notes.test.ts` — Supertest tests per [contracts/notes.md](contracts/notes.md): GET with `notableType`/`notableId` params (200, newest-first), POST (201 with author + createdAt), PUT by author (200, `editedAt` set), PUT by non-author (403), DELETE by author (204), DELETE by admin (204), DELETE by non-author (403)

### Backend Implementation

- [ ] T089 [P] Create `backend/src/routes/notes.ts` — mount `GET /api/notes`, `POST /api/notes`, `PUT /api/notes/:id`, `DELETE /api/notes/:id` per [contracts/notes.md](contracts/notes.md)
- [ ] T090 Create `backend/src/controllers/notesController.ts` — validate `notableType` is one of `wedding|event|guest`; verify `notableId` belongs to a wedding the caller has access to before insert; restrict PUT/DELETE to note author (or admin); set `editedAt` on first edit; order GET results by `createdAt DESC` per [contracts/notes.md](contracts/notes.md) and [data-model.md → notes](data-model.md)

### Frontend Implementation

- [ ] T091 [US5] Install `@tiptap/react`, `@tiptap/starter-kit`, and required extensions (`@tiptap/extension-underline`) in `frontend/`
- [ ] T092 [US5] Write component test for `frontend/src/components/notes/NoteEditor.tsx` — renders Tiptap editor, saves on submit, disables save when empty
- [ ] T093 [US5] Create `frontend/src/components/notes/NoteEditor.tsx` — Tiptap editor with Bold, Italic, Underline, BulletList, OrderedList, Heading extensions; serialises to JSON string on save; calls `POST /api/notes` per [contracts/notes.md](contracts/notes.md) and [research.md → Rich Text](research.md)
- [ ] T094 [US5] Create `frontend/src/components/notes/NoteItem.tsx` — displays note body (rendered Tiptap JSON), author name, `createdAt` datetime, "edited" indicator when `editedAt` is non-null; shows Edit control only if `author.id === currentUser.id` per [contracts/notes.md](contracts/notes.md)
- [ ] T095 [US5] Create `frontend/src/components/notes/NoteList.tsx` — renders a list of `NoteItem`; fetches from `GET /api/notes?notableType=X&notableId=Y`; handles empty state
- [ ] T096 [US5] Add notes panel with `NoteEditor` + `NoteList` to `frontend/src/pages/WeddingDashboardPage.tsx` (notableType=wedding)
- [ ] T097 [US5] [P] Add notes panel to event detail view within `EventsPage.tsx` or a dedicated `EventDetailPanel.tsx` (notableType=event)
- [ ] T098 [US5] [P] Add notes panel to guest detail panel within `GuestsPage.tsx` or a dedicated `GuestDetailPanel.tsx` (notableType=guest)

**Checkpoint**: Rich text notes persist on weddings, events, and guests. Timestamps, author attribution, and "edited" indicator all render correctly.

---

## Phase 8: User Story 6 — Multi-User Wedding Collaboration (Priority: P2)

**Goal**: A wedding owner can add another registered user as an editor by email. The collaborator sees the shared wedding in their list and has full edit access.

**Independent Test**: As User A add User B by email; log in as User B; confirm shared wedding appears; make a change as User B; confirm User A sees it. See [quickstart.md → Scenario 6](quickstart.md).

*Note*: Collaborator management endpoints (`POST /api/weddings/:id/users`, `DELETE /api/weddings/:id/users/:userId`) are already implemented in Phase 4's `weddingsController.ts`. This phase adds the integration test and the frontend settings UI.

- [ ] T099 Write `backend/tests/integration/collaboration.test.ts` — full collaboration flow: User A creates wedding → adds User B by email → User B fetches wedding list and confirms access → User B modifies a guest → User A confirms change visible per [quickstart.md → Scenario 6](quickstart.md)
- [ ] T100 [US6] Write component test for `frontend/src/components/wedding/CollaboratorsPanel.tsx` — renders editor list, shows add-by-email form, shows error when email not found
- [ ] T101 [US6] Create `frontend/src/components/wedding/CollaboratorsPanel.tsx` — lists current editors with owner indicator; email input to add collaborator via `POST /api/weddings/:id/users`; remove button for non-owner editors via `DELETE /api/weddings/:id/users/:userId` per [contracts/weddings.md → POST /users](contracts/weddings.md)
- [ ] T102 [US6] Add wedding settings section to `WeddingDashboardPage.tsx` containing `CollaboratorsPanel`

**Checkpoint**: Collaborator add/remove works. Both editors can manage the wedding independently.

---

## Phase 9: User Story 7 — Admin Management (Priority: P3)

**Goal**: Admin users can view all weddings and all users system-wide, and update user roles. Non-admin users receive 403 on all admin routes.

**Independent Test**: Log in as admin → navigate to `/admin` → verify all weddings visible including those not owned by admin → edit a guest on another user's wedding → confirm save per [quickstart.md → Scenario 7](quickstart.md).

### Contract Tests (write first — must fail before T105)

- [ ] T103 Write `backend/tests/contract/admin.test.ts` — Supertest tests per [contracts/admin.md](contracts/admin.md): all admin routes return 403 for non-admin users, `GET /api/admin/weddings` (200 paginated list), `GET /api/admin/weddings/:id` (200 full detail), `GET /api/admin/users` (200 paginated), `PATCH /api/admin/users/:id` role update (200), admin self-demotion guard (400)

### Backend Implementation

- [ ] T104 [P] Create `backend/src/routes/admin.ts` — mount all admin routes gated by `requireAdmin()` middleware per [contracts/admin.md](contracts/admin.md)
- [ ] T105 Create `backend/src/controllers/adminController.ts` — implement paginated wedding list with editor details, any-wedding GET (reuses wedding detail shape), paginated user list, PATCH user role with self-demotion guard per [contracts/admin.md](contracts/admin.md)

### Frontend Implementation

- [ ] T106 [US7] Write component test for `frontend/src/pages/AdminPage.tsx` — redirects non-admin users to `/weddings`, renders wedding and user lists for admin
- [ ] T107 [US7] Create `frontend/src/pages/AdminPage.tsx` — tab or section layout: "Weddings" (paginated list from `GET /api/admin/weddings`) and "Users" (paginated list from `GET /api/admin/users` with role toggle) per [contracts/admin.md](contracts/admin.md)
- [ ] T108 [US7] Add admin route `/admin` to router in `frontend/src/main.tsx` — role-gated: redirects users with `role !== 'admin'` to `/weddings`

**Checkpoint**: Admin users can see and edit all weddings and users. Non-admins get 403 on API calls and redirect on frontend.

---

## Phase 10: Integration Tests

**Purpose**: Validate complete multi-step workflows against the running backend.

- [ ] T109 Write `backend/tests/integration/wedding-setup.test.ts` — register → login → create wedding → add 2 events → verify dashboard shows 0 counts per [quickstart.md → Scenario 1](quickstart.md)
- [ ] T110 Write `backend/tests/integration/guest-assignment.test.ts` — create wedding + events → add guests → POST invitations → verify GET /guests shows invitations with status `newly_added` → PUT status to `accepted` → verify dashboard counts update per [quickstart.md → Scenarios 2 & 3](quickstart.md)
- [ ] T111 Write `backend/tests/integration/notes.test.ts` — create note on wedding, event, guest → verify `editedAt` null → edit note → verify `editedAt` set → attempt edit as different user → verify 403 per [quickstart.md → Scenario 5](quickstart.md)

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Responsive layout, error states, and cross-story UX consistency.

- [ ] T112 Audit mobile layout for all 6 pages at 320px viewport width — fix any horizontal overflow or unreadable layouts per [spec.md → FR-030–032](spec.md)
- [ ] T113 Verify `@dnd-kit` touch drag-and-drop on mobile viewport in `GuestsPage.tsx` and `EventsPage.tsx` per [spec.md → FR-031](spec.md)
- [ ] T114 [P] Add `frontend/src/components/shared/ErrorBoundary.tsx` and wrap top-level routes
- [ ] T115 [P] Add loading spinner states to all async page fetches using `LoadingSpinner.tsx` from T040
- [ ] T116 Run all 7 manual validation scenarios from [quickstart.md → Validation Scenarios](quickstart.md) and confirm each passes
- [ ] T117 Run `tsc --noEmit` in `backend/` and `frontend/` — confirm zero TypeScript errors
- [ ] T118 Run full backend test suite with coverage — confirm all contract and integration tests pass

---

## Phase 12: Deployment

**Purpose**: Application live on A2 shared hosting. Follow [research.md → Hosting → Deployment workflow](research.md) and [quickstart.md → Deployment](quickstart.md).

- [ ] T119 Compile backend TypeScript: `cd backend && npm run build` — confirm `backend/dist/` is generated without errors
- [ ] T120 Build frontend: `cd frontend && npm run build` — confirm `frontend/dist/` is generated
- [ ] T121 Copy `frontend/dist/*` → `backend/public/`
- [ ] T122 Upload `backend/` to A2 shared hosting account via SFTP (exclude `node_modules/`, `src/`, `.env`)
- [ ] T123 In cPanel → Node.js Selector: set app root = `backend/`, startup file = `app.js`, Node.js version = 20
- [ ] T124 Set all production environment variables in cPanel Node.js Selector (`DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `NODE_ENV=production`, `PORT`, `FRONTEND_ORIGIN`)
- [ ] T125 Run `npm install --production` via cPanel's "Run NPM Install" button
- [ ] T126 SSH into A2 server → `cd backend && npx sequelize-cli db:migrate` — confirm all 7 migrations apply to production PostgreSQL
- [ ] T127 Restart Node.js application in cPanel — verify app responds at production URL

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user story phases**
- **US4 Auth (Phase 3)**: Depends on Phase 2 — **BLOCKS all other user story phases** (all workflows require auth)
- **US1 Weddings (Phase 4)**: Depends on Phase 3 — requires authenticated users
- **US2 Guest Assignment (Phase 5)**: Depends on Phase 4 — requires weddings and events to exist
- **US3 Status Management (Phase 6)**: Depends on Phase 5 — requires invitations to exist
- **US5 Notes (Phase 7)**: Depends on Phase 4 — requires weddings, events, and guests (can run in parallel with Phases 5–6)
- **US6 Collaboration (Phase 8)**: Depends on Phase 4 — requires weddings (can run in parallel with Phases 5–7)
- **US7 Admin (Phase 9)**: Depends on Phase 3 — only requires auth and data to exist
- **Integration Tests (Phase 10)**: Depends on Phases 3–8
- **Polish (Phase 11)**: Depends on Phases 3–9
- **Deployment (Phase 12)**: Depends on Phase 11

### User Story Dependencies

- **US4 (Auth)**: First — blocks everything
- **US1 (Weddings)**: After US4
- **US2 (Guest Assignment)**: After US1
- **US3 (Status)**: After US2 (shares invitation backend from US2)
- **US5 (Notes)**: After US1 — can run in parallel with US2, US3
- **US6 (Collaboration)**: After US1 — can run in parallel with US2, US3, US5
- **US7 (Admin)**: After US4 — can run in parallel with US1–US6

### Within Each Phase

- Contract tests MUST be written and confirmed to FAIL before implementation tasks in the same phase
- Models before controllers
- Controllers before routes
- Routes before frontend pages
- Components before pages that use them

### Parallel Opportunities

- All `[P]`-marked tasks within a phase can run simultaneously
- Once Phase 2 is complete: US5, US6, US7 backend work can run in parallel with US2 and US3
- Migrations T018–T024 can be written in parallel (but all must be run together in T025)

---

## Parallel Execution Examples

### Phase 2 — Models in parallel (all independent files)
```
Task: "Create backend/src/db/models/User.ts per data-model.md"       [T011]
Task: "Create backend/src/db/models/Wedding.ts per data-model.md"    [T012]
Task: "Create backend/src/db/models/WeddingUser.ts per data-model.md"[T013]
Task: "Create backend/src/db/models/Event.ts per data-model.md"      [T014]
Task: "Create backend/src/db/models/Guest.ts per data-model.md"      [T015]
Task: "Create backend/src/db/models/Invitation.ts per data-model.md" [T016]
Task: "Create backend/src/db/models/Note.ts per data-model.md"       [T017]
```

### Phase 5 — Parallel backend stubs before controllers
```
Task: "Create backend/src/routes/guests.ts"      [T068]
Task: "Create backend/src/routes/invitations.ts" [T070]
```

### Phase 7 — Notes panels on all entity types (after NoteList exists)
```
Task: "Add notes panel to WeddingDashboardPage.tsx" [T096]
Task: "Add notes panel to event detail view"        [T097]
Task: "Add notes panel to guest detail panel"       [T098]
```

---

## Implementation Strategy

### MVP First (US4 + US1 + US2 + US3 only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational — **critical gate**
3. Complete Phase 3: US4 (Auth) — required before anything
4. Complete Phase 4: US1 (Weddings + Events)
5. Complete Phase 5: US2 (Guest Assignment)
6. Complete Phase 6: US3 (Status Management)
7. **STOP and VALIDATE**: Run Scenarios 1–4 from [quickstart.md](quickstart.md)
8. The app is fully functional for its core value at this point

### Incremental Delivery After MVP

- Add US5 (Notes) — self-contained, no regressions to core
- Add US6 (Collaboration) — wedding settings panel addition
- Add US7 (Admin) — new page + new routes, isolated from user-facing flow
- Phase 11 Polish (Responsive) — final sweep
- Phase 12 Deployment

### Parallel Team Strategy

With multiple developers, once Phase 2 is complete:

- Developer A: US4 (Auth) → US1 (Weddings)
- Developer B: US5 (Notes) backend + frontend
- Developer C: US6 (Collaboration) + US7 (Admin) backend
- All converge on US2/US3 (Guest Assignment + Status) once US1 is done

---

## Notes

- `[P]` = parallelizable within the phase — different files, no incomplete dependencies
- `[USx]` label maps each task to its user story for traceability
- Contract tests precede every controller implementation (Constitution Principle I: TDD is non-negotiable)
- Commit after each task or logical group of [P] tasks
- Stop at each phase checkpoint to validate the story works independently before moving on
- Avoid cross-story file conflicts — each story's components are in their own subdirectory
