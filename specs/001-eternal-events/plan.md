# Implementation Plan: Eternal Events — Wedding Event Planner

**Branch**: `001-eternal-events` | **Date**: 2026-06-23 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-eternal-events/spec.md`

---

## Summary

Eternal Events is a responsive web application for wedding planning. Couples create and manage weddings, events within those weddings, and guest lists with per-event invitation tracking (drag-and-drop assignment, inline status management, and rich text notes). The application supports multi-user wedding collaboration and an admin role.

**Technical approach**: React frontend + Node/Express backend + PostgreSQL, deployed as a single Node application on A2 shared hosting via cPanel's Passenger-based Node.js Selector. The backend serves both the REST API (`/api/*`) and the compiled React static files, eliminating CORS complexity in the shared hosting environment.

---

## Technical Context

**Language/Version**: Node.js 20 LTS (backend) · React 18 (frontend) · TypeScript 5

**Primary Dependencies**:
- Backend: Express 4, Sequelize 6 + sequelize-cli + pg + pg-hstore, jsonwebtoken, bcryptjs, express-validator, cors, helmet · TypeScript 5, ts-node-dev, `@types/node` `@types/express` `@types/bcryptjs` `@types/jsonwebtoken` `@types/cors`
- Frontend: React 18, Vite, React Router v6, @dnd-kit/core + @dnd-kit/sortable, Tiptap (rich text) · TypeScript 5, `@types/react` `@types/react-dom`
- Testing: Jest + Supertest + `@types/jest` + `@types/supertest` + `ts-jest` (backend) · Vitest + React Testing Library (frontend)

**Storage**: PostgreSQL (provisioned via cPanel PostgreSQL Databases on A2; connection via localhost:5432)

**Testing**: Jest + Supertest for backend contract and integration tests; Vitest + React Testing Library for frontend component tests

**Target Platform**: A2 Hosting shared plan — Apache + Phusion Passenger for Node.js; cPanel environment; no root access; no Docker; static React build served by the Node process from `backend/public/`

**Project Type**: Web application — REST API backend + React SPA frontend, deployed together as a single Node app

**Performance Goals**: < 500ms API response for all standard operations; status changes reflected in UI within 2 seconds (SC-002); all pages load in under 3 seconds on a 4G connection

**Constraints**: Shared hosting — Passenger idle-timeout applies (app restarts on first request after idle; acceptable for wedding planning use); max PostgreSQL connections limited (~20 on shared plan); no background job runners; no Redis; file storage is local filesystem only

**Scale/Scope**: Hundreds of guests per wedding, dozens of events per wedding, tens of weddings per deployment; no horizontal scaling requirement

---

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status | Notes |
|-----------|------|--------|-------|
| **I. Test-First** | Test suite configured before any implementation tasks begin; contract tests written for all endpoints before backend code | ✅ PASS | Jest + Supertest configured in Phase 1 setup tasks; Vitest configured for frontend; TDD cycle enforced per task |
| **II. Separation of Concerns** | Backend exposes REST API only; frontend has no business logic; shared types defined in contracts layer | ✅ PASS | All business logic in backend controllers/services; frontend is presentation only; API contracts in `specs/001-eternal-events/contracts/` |
| **III. API Contract Integrity** | All REST endpoints defined in `contracts/` before implementation; contract tests required for every endpoint | ✅ PASS | Full contract suite documented in Phase 1; contract tests are Phase 2 task prerequisites |
| **IV. Simplicity / YAGNI** | Express (not Fastify/NestJS); React Context (not Redux); no microservices; no message queues | ✅ PASS | Stack is minimal for requirements; no speculative abstractions; see Complexity Tracking if any violation arises |
| **V. Security by Default** | JWT auth with bcrypt; express-validator on all endpoints; helmet for headers; OWASP A01–A10 reviewed | ✅ PASS | Auth design complete in contracts; input validation in middleware; HTTPS via Let's Encrypt on A2; no PII in logs |

*Post-design re-check*: All principles confirmed after Phase 1 artifact review. No violations introduced by design decisions.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-eternal-events/
├── plan.md              # This file
├── research.md          # Phase 0 — technology decisions and hosting constraints
├── data-model.md        # Phase 1 — entity definitions and relationships
├── quickstart.md        # Phase 1 — local dev setup and validation scenarios
├── contracts/
│   ├── overview.md      # Base URL, auth headers, error envelope, pagination
│   ├── auth.md          # POST /api/auth/register, login, logout, me
│   ├── weddings.md      # CRUD + dashboard + collaborators
│   ├── events.md        # CRUD within a wedding
│   ├── guests.md        # CRUD within a wedding
│   ├── invitations.md   # Assignment + status management
│   ├── notes.md         # CRUD notes on any notable
│   └── admin.md         # Admin-only endpoints
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── weddingsController.ts
│   │   ├── eventsController.ts
│   │   ├── guestsController.ts
│   │   ├── invitationsController.ts
│   │   ├── notesController.ts
│   │   └── adminController.ts
│   ├── middleware/
│   │   ├── authenticate.ts      # JWT verification
│   │   ├── authorize.ts         # Role + wedding-access checks
│   │   └── validate.ts          # express-validator error handler
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── weddings.ts
│   │   ├── events.ts
│   │   ├── guests.ts
│   │   ├── invitations.ts
│   │   ├── notes.ts
│   │   └── admin.ts
│   ├── types/
│   │   └── index.ts             # Shared interfaces (AuthRequest, etc.)
│   └── db/
│       ├── index.ts             # Sequelize instance + model loader
│       └── models/              # Sequelize model definitions
│           ├── User.ts
│           ├── Wedding.ts
│           ├── WeddingUser.ts
│           ├── Event.ts
│           ├── Guest.ts
│           ├── Invitation.ts
│           └── Note.ts
├── config/
│   └── database.js              # Sequelize CLI config — must stay .js (sequelize-cli limitation)
├── migrations/                  # sequelize-cli migration files — plain .js (CLI-generated)
├── seeders/                     # optional seed data
├── tests/
│   ├── contract/                # Supertest contract tests — written before implementation
│   ├── integration/             # Multi-step workflow tests
│   └── unit/                    # Controller/service unit tests
├── public/                      # React build output copied here during deployment
├── dist/                        # tsc compilation output (gitignored)
├── app.ts                       # Express app bootstrap
├── app.js                       # Passenger entry point — requires dist/app.js at runtime
├── tsconfig.json
└── package.json

frontend/
├── src/
│   ├── components/
│   │   ├── auth/                # LoginForm, RegisterForm
│   │   ├── wedding/             # WeddingCard, WeddingForm, Dashboard
│   │   ├── events/              # EventCard, EventForm, EventGuestList
│   │   ├── guests/              # GuestRow, GuestForm, GuestEventBadge
│   │   ├── invitations/         # StatusBadge, StatusPicker
│   │   ├── notes/               # NoteEditor, NoteList, NoteItem
│   │   └── shared/              # Button, Modal, DragLayer, LoadingSpinner
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── WeddingsPage.tsx
│   │   ├── WeddingDashboardPage.tsx
│   │   ├── GuestsPage.tsx
│   │   ├── EventsPage.tsx
│   │   └── AdminPage.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useWedding.ts
│   │   └── useDragDrop.ts
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   └── WeddingContext.tsx
│   ├── types/
│   │   └── index.ts             # Shared API response types (Wedding, Guest, Invitation, etc.)
│   └── services/
│       └── api.ts               # Centralized fetch wrapper; base URL from env
├── tests/
│   ├── components/
│   └── pages/
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json

.env.example                     # Template for local and production env vars
```

**Structure Decision**: Web application (Option 2 variant). Frontend and backend are separate source trees in the same repository. On deployment to A2, `npm run build` in `frontend/` produces `dist/`, which is copied to `backend/public/`. The Node/Express app serves static files from `public/` for all non-API routes. Single Passenger process handles everything.

---

## Key Patterns

Two implementation patterns referenced throughout the sequence but not shown in other files.

### `backend/config/database.js` — Sequelize CLI config

```js
require('dotenv').config();
module.exports = {
  development: {
    url: process.env.DATABASE_URL,
    dialect: 'postgres',
    dialectOptions: { ssl: false },
  },
  test: {
    url: process.env.DATABASE_URL_TEST,
    dialect: 'postgres',
  },
  production: {
    url: process.env.DATABASE_URL,
    dialect: 'postgres',
    dialectOptions: { ssl: { rejectUnauthorized: false } },
  },
};
```

### `backend/src/db/index.ts` — Sequelize instance and model loader

```ts
import { Sequelize } from 'sequelize';
import { initUser, User } from './models/User';
import { initWedding, Wedding } from './models/Wedding';
import { initWeddingUser, WeddingUser } from './models/WeddingUser';
import { initEvent, Event } from './models/Event';
import { initGuest, Guest } from './models/Guest';
import { initInvitation, Invitation } from './models/Invitation';
import { initNote, Note } from './models/Note';

const sequelize = new Sequelize(process.env.DATABASE_URL!, {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
});

const models = { User, Wedding, WeddingUser, Event, Guest, Invitation, Note };

[initUser, initWedding, initWeddingUser, initEvent, initGuest, initInvitation, initNote]
  .forEach(init => init(sequelize));

Object.values(models).forEach(model => {
  if ('associate' in model) (model as any).associate(models);
});

export { sequelize, User, Wedding, WeddingUser, Event, Guest, Invitation, Note };
```

### `backend/src/app.ts` — Express bootstrap with SPA catch-all

```ts
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import path from 'path';

import authRoutes from './routes/auth';
import weddingRoutes from './routes/weddings';
// ... other route imports

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN, credentials: true }));
app.use(cookieParser());
app.use(compression());
app.use(express.json());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/weddings', weddingRoutes);
// ... other API routes

// Serve React build for all non-API routes (SPA catch-all)
const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

export default app;
```

---

## Implementation Sequence

*Each phase lists the files to create and the detail documents to consult. Phases build on each other — do not skip ahead. The TDD cycle (Principle I) applies within every phase that produces a controller or component: write the test first, confirm it fails, then implement.*

*tasks.md (generated by `/speckit-tasks`) will break each phase into discrete numbered tasks. This sequence is the ordering contract that tasks.md must follow.*

---

### Phase 1 — Repository Scaffold
**Goal**: Both packages initialised, TypeScript compiles, dev servers start.

- Create `backend/package.json` with all backend dependencies from Technical Context above
- Create `frontend/package.json` with all frontend dependencies
- Create `backend/tsconfig.json` (`target: ES2022`, `module: CommonJS`, `outDir: ./dist`, `rootDir: ./src`, `strict: true`)
- Create `frontend/tsconfig.json` (`target: ES2020`, `module: ESNext`, `jsx: react-jsx`, `strict: true`) and `frontend/vite.config.ts`
- Create `backend/app.js` (one-liner Passenger entry point: `require('./dist/app')`)
- Create `.env.example` with: `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `NODE_ENV`, `PORT`, `FRONTEND_ORIGIN`
- **Reference**: [research.md → TypeScript](research.md) for tsconfig values; [quickstart.md → Local Setup](quickstart.md) for required env vars

---

### Phase 2 — Database Layer
**Goal**: All migrations apply cleanly, models load, Sequelize connects to both dev and test databases.

- Create `backend/config/database.js` — see Key Patterns above
- Create `backend/src/db/index.ts` — see Key Patterns above
- Write all 7 model files in `backend/src/db/models/`
- Generate and write migration files in dependency order: `users` → `weddings` → `wedding_users` → `events` → `guests` → `invitations` → `notes`
- Each migration: `queryInterface.createTable()` for columns + `queryInterface.addConstraint()` for FK cascade rules
- **Reference**: [data-model.md](data-model.md) for every column type, constraint, enum value, index, and relationship

---

### Phase 3 — Backend Foundation
**Goal**: Express app starts, middleware stack is wired, all routes return 404 stubs.

- Create `backend/src/app.ts` — see Key Patterns above (helmet, cors, cookie-parser, compression, JSON body, route mounts, SPA catch-all)
- Create `backend/src/types/index.ts` — `AuthRequest` interface (extends `Request` with `user: User`)
- Create `backend/src/middleware/authenticate.ts` — verify JWT from `token` httpOnly cookie; attach user to `req.user`
- Create `backend/src/middleware/authorize.ts` — `requireWeddingEditor(weddingId)` and `requireAdmin()` factory functions
- Create `backend/src/middleware/validate.ts` — collects `validationResult` errors and returns `400 VALIDATION_ERROR` envelope
- **Reference**: [research.md → Authentication](research.md) for JWT/cookie approach; [contracts/overview.md](contracts/overview.md) for error envelope format

---

### Phase 4 — Auth Endpoints
**Goal**: Register, login, logout, refresh, and me all pass contract tests.

- **Write `backend/tests/contract/auth.test.ts` first (TDD)**
- Implement `backend/src/routes/auth.ts` and `backend/src/controllers/authController.ts`
- **Reference**: [contracts/auth.md](contracts/auth.md) for every endpoint's request shape, response shape, and error codes; [data-model.md → users](data-model.md) for field constraints

---

### Phase 5 — Wedding & Event Endpoints
**Goal**: Wedding CRUD, dashboard aggregation, collaborator management, and event CRUD pass contract tests.

- **Write contract tests first**
- Implement routes and controllers for weddings and events
- Dashboard query: Sequelize `findAll` with `GROUP BY event_id, status` on the `invitations` table — see [data-model.md → invitations → Derived data](data-model.md)
- **Reference**: [contracts/weddings.md](contracts/weddings.md); [contracts/events.md](contracts/events.md)

---

### Phase 6 — Guest, Invitation & Note Endpoints
**Goal**: Guest CRUD, invitation assignment/status, and polymorphic notes pass contract tests.

- **Write contract tests first for each resource**
- Implement in order: guests → invitations → notes
- Notes authorization: verify `notableId` belongs to a wedding the caller can access before insert
- **Reference**: [contracts/guests.md](contracts/guests.md); [contracts/invitations.md](contracts/invitations.md); [contracts/notes.md](contracts/notes.md); [data-model.md → notes](data-model.md) for polymorphic FK pattern

---

### Phase 7 — Admin Endpoints
**Goal**: Admin wedding list and user management pass contract tests; non-admins receive 403.

- **Write contract tests first**
- The `requireAdmin()` middleware (Phase 3) gates all `/api/admin/*` routes
- **Reference**: [contracts/admin.md](contracts/admin.md)

---

### Phase 8 — Integration Tests
**Goal**: Primary end-to-end workflows pass as multi-step tests.

- Write `backend/tests/integration/` tests for the primary flows
- **Reference**: [quickstart.md → Validation Scenarios](quickstart.md) — each scenario maps directly to an integration test

---

### Phase 9 — Frontend Scaffold
**Goal**: React SPA builds, routes exist, API service layer is typed.

- Init Vite + React 18 + TypeScript in `frontend/`
- Configure React Router v6 routes for all pages in the Project Structure above
- Create `frontend/src/services/api.ts` (typed fetch wrapper, reads `VITE_API_BASE_URL`, applies the response envelope from [contracts/overview.md](contracts/overview.md))
- Create `frontend/src/types/index.ts` (TypeScript interfaces for `Wedding`, `Event`, `Guest`, `Invitation`, `Note`, `User` mirroring the JSON shapes in the contracts)
- Create `AuthContext.tsx` and `WeddingContext.tsx`
- **Reference**: [contracts/overview.md](contracts/overview.md) for response envelope; [research.md → TypeScript → Shared types](research.md)

---

### Phase 10 — Auth UI & Route Guards
**Goal**: Registration, login, logout work; protected routes redirect unauthenticated users.

- `HomePage.tsx` — marketing content for unauthenticated users; redirect to dashboard for authenticated
- `LoginForm`, `RegisterForm` components
- Protected route wrapper using `AuthContext`
- **Reference**: [spec.md → US4](spec.md) acceptance scenarios; [contracts/auth.md](contracts/auth.md)

---

### Phase 11 — Wedding Management UI
**Goal**: Couples can create, view, and edit weddings; dashboard shows live event status counts.

- `WeddingsPage.tsx` (list view), `WeddingDashboardPage.tsx` (detail + status dashboard)
- Wedding and event CRUD forms
- **Reference**: [spec.md → US1, US3](spec.md); [contracts/weddings.md](contracts/weddings.md) dashboard endpoint

---

### Phase 12 — Guest Management & Drag-and-Drop UI
**Goal**: Guests page and Events page with working drag-and-drop assignment and inline status editing.

- `GuestsPage.tsx` — guest list with event badges and inline status picker
- `EventsPage.tsx` — event columns with guest lists
- `@dnd-kit` drag zones: event chips dragged onto guest rows (Guests page); guest chips dragged onto event columns (Events page)
- Inline guest quick-add during drag session
- Status picker: immediate `PATCH /api/invitations/:id` on change — no save button
- **Reference**: [spec.md → US2, US3](spec.md); [research.md → Drag and Drop](research.md); [contracts/guests.md](contracts/guests.md); [contracts/invitations.md](contracts/invitations.md)

---

### Phase 13 — Notes UI
**Goal**: Rich text notes work on weddings, events, and guests with timestamps and author attribution.

- `NoteEditor.tsx` (Tiptap instance), `NoteList.tsx`, `NoteItem.tsx`
- Notes section embedded in wedding detail, event detail, and guest detail panels
- "Edited" indicator when `editedAt` is non-null
- **Reference**: [spec.md → US5](spec.md); [research.md → Rich Text](research.md); [contracts/notes.md](contracts/notes.md)

---

### Phase 14 — Admin UI
**Goal**: Admin users can view and manage all weddings and users.

- `AdminPage.tsx` with wedding list and user list
- Role-gated route (non-admins redirected to their dashboard)
- **Reference**: [spec.md → US7](spec.md); [contracts/admin.md](contracts/admin.md)

---

### Phase 15 — Responsive Polish
**Goal**: All pages fully usable on 320px–desktop without horizontal scrolling or forced zoom.

- Mobile-first CSS audit across all pages and components
- Verify `@dnd-kit` touch events on a real mobile device or device emulator
- **Reference**: [spec.md → FR-030–032, SC-007](spec.md)

---

### Phase 16 — Deployment
**Goal**: Application live on A2 shared hosting.

- Follow deployment workflow in [research.md → Hosting](research.md) and [quickstart.md → Deployment](quickstart.md)

---

## Complexity Tracking

> No constitution violations. Table left intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| — | — | — |
