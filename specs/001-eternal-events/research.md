# Research: Eternal Events — Technology Decisions & Hosting Constraints

**Phase**: 0 | **Date**: 2026-06-23 | **Plan**: [plan.md](plan.md)

---

## Hosting: A2 Shared Hosting Plan

**Decision**: Deploy as a single Node.js application via cPanel's Node.js Selector (Phusion Passenger). The Express backend serves both the REST API and the compiled React static files.

**Rationale**: A2 shared plans support Node.js via Passenger. Running one process that serves both frontend and API avoids CORS configuration, requires only one Passenger app registration in cPanel, and keeps deployment simple — copy files, restart app.

**Key constraints discovered**:
- **Node.js versions available**: 16, 18, 20, 22 — using 20 LTS for stability.
- **PostgreSQL**: Available on A2 shared plans via cPanel → PostgreSQL Databases. Connection host is `localhost`, port `5432`. Max ~20 simultaneous connections on shared plans.
- **Process management**: Passenger starts and restarts the app automatically. No PM2. The startup file must be `app.js` in the app root.
- **Environment variables**: Set in cPanel's Node.js Selector UI, not in a `.env` file on the server.
- **Static files**: Node/Express serves `backend/public/` for all non-API routes. React's `dist/` is copied there at deploy time.
- **HTTPS**: Let's Encrypt SSL available through cPanel AutoSSL. No additional configuration needed.
- **No root access**: No Docker, no `systemd`, no custom Apache modules. Standard cPanel shared environment only.
- **Idle restarts**: Passenger may put the app to sleep after prolonged inactivity. First request after idle has a ~2–5s cold start. Acceptable for a low-traffic wedding planning app.

**Deployment workflow**:
1. Compile backend TypeScript: `cd backend && npm run build` → produces `backend/dist/`
2. `cd frontend && npm run build` → produces `frontend/dist/`
3. Copy `frontend/dist/*` → `backend/public/`
4. Upload `backend/` to A2 server (excluding `node_modules/` and `src/`)
5. In cPanel Node.js Selector: set app root, startup file (`app.js`), Node version (20), environment variables
6. Run `npm install --production` via cPanel's "Run NPM Install" button
7. SSH → `cd backend && npx sequelize-cli db:migrate`
8. Restart application in cPanel

**Alternatives considered**:
- Apache serves static files + separate Node API on a subdomain — more complex DNS/CORS, two cPanel app registrations
- Separate frontend hosting (Netlify/Vercel) + A2 for API — violates user's intent to host on A2; introduces CORS
- Using a Node framework with a built-in frontend builder (Remix/Next.js) — higher complexity than required; YAGNI

---

## Language: TypeScript 5

**Decision**: TypeScript 5 for both backend and frontend.

**Backend compilation**:
- Source in `backend/src/` compiled by `tsc` to `backend/dist/`
- `ts-node-dev` used for local development (no manual compile step)
- Passenger on A2 requires a plain `.js` entry point: `backend/app.js` is a one-liner that `require('./dist/app')`. The `tsc` build must run before deployment.
- `tsconfig.json`: `target: ES2022`, `module: CommonJS` (required for Node.js + Passenger), `outDir: ./dist`, `rootDir: ./src`, `strict: true`

**Sequelize CLI limitation**: `sequelize-cli` generates and runs plain `.js` migration and config files. `config/database.js` and all `migrations/*.js` files stay as JavaScript. Models and application code are TypeScript.

**Frontend**: Vite has native TypeScript support — no separate compilation step in development. `vite build` handles TS transpilation. `tsconfig.json`: `target: ES2020`, `module: ESNext`, `jsx: react-jsx`, `strict: true`.

**Shared types**: API response shapes are defined in `frontend/src/types/index.ts` (e.g. `Wedding`, `Guest`, `Invitation`). These mirror the JSON returned by the API contracts. The backend defines its own interfaces in `backend/src/types/index.ts`. They are kept in sync manually — no shared package needed at this scale (YAGNI).

---

## Backend: Node.js + Express

**Decision**: Node.js 20 LTS with Express 4.x.

**Rationale**: Express is the simplest framework that satisfies requirements. It is well-understood, has minimal configuration overhead, and runs reliably under Passenger. More opinionated frameworks (NestJS, Hapi) would add setup time and complexity with no functional benefit at this scale.

**Key libraries**:
- `express` 4.x — routing and middleware
- `helmet` — sets secure HTTP headers (OWASP A05: Security Misconfiguration)
- `cors` — configures allowed origins; locked to frontend domain in production
- `express-validator` — input validation at route boundaries (OWASP A03: Injection)
- `compression` — gzip responses for static file serving

---

## Authentication: JWT + bcrypt

**Decision**: Stateless JWT authentication. Tokens stored in `httpOnly` cookies (not localStorage).

**Rationale**: `httpOnly` cookies prevent XSS-based token theft (OWASP A07: Identification and Authentication Failures). Stateless JWTs work without Redis or a session store, which shared hosting doesn't provide. Short-lived access tokens (15 min) with a refresh token (7 days) stored in `httpOnly` cookie balances security and usability.

**Libraries**: `jsonwebtoken`, `bcryptjs` (pure-JS bcrypt — no native bindings required, important for shared hosting compatibility), `cookie-parser`.

**OWASP considerations addressed**:
- A01 Broken Access Control: per-request authorization middleware checks wedding membership and role
- A02 Cryptographic Failures: bcrypt with cost factor 12; JWT signed with HS256 and a 256-bit secret
- A03 Injection: express-validator on all inputs; Sequelize parameterizes all queries
- A07 Auth failures: rate limiting on auth endpoints (express-rate-limit)

---

## ORM: Sequelize

**Decision**: Sequelize 6 with `sequelize-cli` for migrations and model management.

**Rationale**: Sequelize is a mature, battle-tested Node.js ORM with first-class PostgreSQL support via the `pg` driver. Its migration system (`sequelize-cli db:migrate`) is straightforward, generates timestamped migration files, and runs reliably without a build step — no code generation required at deploy time, which suits the A2 shared hosting environment. Models are plain JavaScript classes that load at runtime.

**Libraries**: `sequelize`, `sequelize-cli` (dev), `pg`, `pg-hstore`.

**Key conventions**:
- Models defined as ES6 classes extending `Model` in `backend/src/db/models/`
- A central `backend/src/db/index.js` imports all models, calls `associate()` on each, and exports the Sequelize instance
- Migrations live in `backend/migrations/` and are run with `npx sequelize-cli db:migrate`
- Database config in `backend/config/database.js`, reading connection details from environment variables
- `underscored: true` on all models so Sequelize maps camelCase attributes to snake_case columns automatically

**Alternative considered**: Prisma — excellent DX and schema documentation, but requires a build/generation step (`prisma generate`) that adds friction on shared hosting deployments. Knex.js — lower-level and requires fully manual migration authoring without model associations.

---

## Frontend: React 18 + Vite

**Decision**: React 18 with Vite as the build tool.

**Rationale**: Vite produces optimized static bundles, has fast HMR for development, and generates output (`dist/`) that can be dropped into `backend/public/` with no further processing. Create React App is deprecated.

**Routing**: React Router v6 (client-side SPA routing; catch-all served by Express for deep links).

**State management**: React Context + `useReducer`. No Redux or Zustand. Auth state and current wedding state are the only global concerns; Context is sufficient. (YAGNI — Redux adds complexity that isn't justified at this scale.)

---

## Drag and Drop: @dnd-kit

**Decision**: `@dnd-kit/core` + `@dnd-kit/sortable`.

**Rationale**: @dnd-kit is the current leading drag-and-drop library for React. It is built for accessibility (keyboard navigation, ARIA) and has native touch support, satisfying FR-031 (touch-friendly mobile interaction). It uses pointer events rather than the HTML5 Drag and Drop API, which works correctly on both mouse and touch devices.

**Alternative considered**: `react-beautiful-dnd` — archived/unmaintained as of 2023. `react-dnd` — older, heavier, no first-class touch support.

---

## Rich Text: Tiptap

**Decision**: Tiptap (headless rich text editor built on ProseMirror).

**Rationale**: Tiptap is a headless editor — it provides the editing engine and exposes React hooks/components but imposes no opinionated UI. This aligns with the project's own component library. It supports the required formatting (bold, italic, underline, lists, headings) via extension modules and serializes to/from JSON for storage (stored as `TEXT` in PostgreSQL, serialized JSON). Quill and Draft.js are older and heavier for this use case.

---

## Testing

**Backend**: Jest as the test runner; Supertest for HTTP-level contract tests against the Express app; jest-extended for richer assertions. Test database: a dedicated PostgreSQL database (`eternal_events_test`) isolated from development.

**Frontend**: Vitest (Vite-native test runner, API-compatible with Jest); React Testing Library for component testing; jsdom for browser environment simulation.

**Test categories**:
- **Contract tests** (backend): Verify every API endpoint request/response shape matches the contracts in `contracts/`. Written first (TDD Principle I).
- **Integration tests** (backend): Multi-step workflow tests (e.g., register → create wedding → add guest → assign to event → change status).
- **Unit tests**: Controller functions, middleware logic, utility functions.
- **Component tests** (frontend): User interaction scenarios for key components (DragDrop, StatusPicker, NoteEditor).
