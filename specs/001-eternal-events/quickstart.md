# Quickstart & Validation Guide: Eternal Events

**Phase**: 1 | **Date**: 2026-06-23 | **Plan**: [plan.md](plan.md)

This guide covers local development setup and validation scenarios for confirming the feature works end-to-end. It is NOT an implementation guide — see `tasks.md` for implementation steps.

---

## Prerequisites

- Node.js 20 LTS (`node --version` → `v20.x.x`)
- PostgreSQL running locally (version 14+)
- `npm` or `yarn`
- Two terminal windows (one for backend, one for frontend)

---

## Local Setup

### 1. Clone and install

```bash
git clone <repo-url> eternal-events
cd eternal-events

# Backend
cd backend && npm install

# Frontend (separate terminal)
cd frontend && npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` in the `backend/` directory:

```bash
cp .env.example backend/.env
```

Minimum required values in `backend/.env`:

```
DATABASE_URL=postgresql://postgres:password@localhost:5432/eternal_events_dev
JWT_SECRET=<minimum-32-character-random-string>
JWT_REFRESH_SECRET=<different-minimum-32-character-random-string>
NODE_ENV=development
PORT=3001
```

Copy `.env.example` to `.env` in `frontend/`:

```bash
cp .env.example frontend/.env
```

Minimum in `frontend/.env`:

```
VITE_API_BASE_URL=http://localhost:3001/api
```

### 3. Create databases

```bash
# In psql or pgAdmin:
CREATE DATABASE eternal_events_dev;
CREATE DATABASE eternal_events_test;
```

### 4. Run migrations

```bash
cd backend
npx sequelize-cli db:migrate
```

### 5. Start development servers

```bash
# Terminal 1 — backend (port 3001, ts-node-dev watches src/)
cd backend && npm run dev

# Terminal 2 — frontend (port 5173, Vite HMR)
cd frontend && npm run dev
```

`npm run dev` in the backend uses `ts-node-dev --respawn src/app.ts` — no manual compile step during development.

App is available at `http://localhost:5173`.

---

## Running Tests

### Backend (contract + integration + unit)

```bash
cd backend

# All tests (ts-jest transpiles on the fly — no separate compile step)
npm test

# Contract tests only (fastest, written first)
npm test -- --testPathPattern=contract

# With coverage
npm test -- --coverage
```

Test database: `eternal_events_test`. Migrations run automatically before the test suite via Jest global setup.

### Frontend (component tests)

```bash
cd frontend
npm test
```

---

## Validation Scenarios

Run these scenarios manually to confirm each user story works end-to-end. These map directly to the acceptance scenarios in [spec.md](spec.md).

---

### Scenario 1: Wedding & Event Setup (US1)

1. Open `http://localhost:5173` — confirm landing page with Register / Log In options.
2. Register a new account (name, email, password).
3. Confirm redirect to wedding creation screen.
4. Create a wedding: name = "Test Wedding", date = any future date.
5. Confirm redirect to wedding detail/dashboard.
6. Add event: name = "Ceremony", datetime = wedding date + 15:00, location = "Chapel".
7. Add event: name = "Reception", datetime = wedding date + 18:00, location = "Ballroom".
8. Confirm both events appear in the event list.
9. Edit wedding name → confirm change persists on refresh.
10. Edit Ceremony location → confirm change persists on refresh.

**Expected**: All creates/edits persist. Dashboard shows 0 guests for each event.

---

### Scenario 2: Guest Assignment via Drag-and-Drop (US2)

1. (Continue from Scenario 1 or re-login.)
2. Navigate to Guests page. Confirm it's empty.
3. Add guests: "Alice Johnson", "Bob Smith", "Carol White".
4. Navigate to **Guests page** → drag "Ceremony" event chip onto Alice → confirm Alice shows Ceremony with status "Newly Added".
5. Navigate to **Events page** → drag Bob onto "Reception" → confirm Bob shows under Reception with status "Newly Added".
6. On Guests page, use "Add guest" inline form → add "Dave Brown" → immediately drag Ceremony onto Dave.
7. Attempt to drag Ceremony onto Alice again → confirm duplicate prevention feedback appears.
8. Remove Ceremony from Carol using the remove control → confirm Carol still appears in guest list with no events.

**Expected**: All assignments persist. Duplicate prevention works. Inline add works without page navigation.

---

### Scenario 3: Invitation Status Management (US3)

1. (Continue from Scenario 2.)
2. Navigate to Guests page.
3. Change Alice's Ceremony status from "Newly Added" to "Accepted" — confirm immediate save (no save button click required).
4. Change Bob's Reception status to "Declined".
5. Navigate to wedding dashboard.
6. Ceremony counts: Accepted = 1, Newly Added = 1 (Dave), total = 2.
7. Reception counts: Declined = 1, total = 1.
8. Change Alice's status back to "Invited" — confirm dashboard updates.

**Expected**: Status changes save immediately. Dashboard counts are always accurate.

---

### Scenario 4: Authentication & Routing (US4)

1. Log out → confirm redirect to landing page.
2. Log back in — confirm redirect to wedding detail (only one wedding).
3. Create a second wedding via navigation.
4. Log out and back in — confirm redirect to wedding **list** (two weddings now).

**Expected**: Routing logic (one wedding → direct to detail; multiple → list) works correctly.

---

### Scenario 5: Rich Text Notes (US5)

1. Navigate to wedding detail. Find the Notes section.
2. Add a note with **bold** text, a *bullet list*, and a heading.
3. Confirm note saved with author name and datetime stamp.
4. Add a second note. Confirm notes display newest-first.
5. Edit your first note — add a word. Confirm "edited" label and edit timestamp appear.
6. (Optional, if second user available) Log in as User B (collaborator) — confirm notes are visible but the Edit control is absent on User A's notes.

**Expected**: Rich text persists. Timestamps and author attribution correct. Edit restriction enforced.

---

### Scenario 6: Multi-User Collaboration (US6)

1. (As User A) Navigate to wedding settings. Add User B by email.
2. Confirm "User B has been added as an editor" feedback.
3. Log in as User B. Confirm the shared wedding appears in their list.
4. As User B, add a guest to the shared wedding.
5. Log back in as User A. Confirm User B's guest appears.

**Expected**: Collaborator access works. Changes by either user are visible to the other.

---

### Scenario 7: Admin (US7)

1. Promote a user to admin (via `PATCH /api/admin/users/:id` using an API client, or via a seed script).
2. Log in as the admin user.
3. Navigate to `/admin` — confirm all weddings appear including those created by other users.
4. Edit a guest on a wedding the admin did not create — confirm the change saves.
5. View the user list — confirm all registered users appear.

**Expected**: Admin has unrestricted access. Non-admin users receive 403 on `/api/admin/*`.

---

## Deployment to A2 Shared Hosting

Refer to [research.md](research.md) → "Deployment workflow" for the step-by-step A2 deployment procedure. Summary:

1. Compile backend TypeScript: `cd backend && npm run build` (outputs to `backend/dist/`)
2. Build frontend: `cd frontend && npm run build`
3. Copy `frontend/dist/*` → `backend/public/`
4. Upload `backend/` to A2 (excluding `node_modules/` and `src/`)
5. cPanel → Node.js Selector → configure app (root: `backend/`, startup: `app.js`, Node: 20)
6. Set environment variables in cPanel Node.js Selector
7. Run `npm install --production` via cPanel
8. SSH → `cd backend && npx sequelize-cli db:migrate`
9. Restart application in cPanel

Note: `backend/app.js` is a plain JS Passenger entry point that does `require('./dist/app')`. The compiled `dist/` must be present before restarting.
