# Deployment — A2 Shared Hosting (Phusion Passenger)

## Architecture

- Phusion Passenger serves `backend/app.js` as the Node.js entry point.
- The backend TypeScript compiles to `backend/dist/`.
- The React frontend builds to `backend/public/` (served as static files by Express).
- A single Node process handles all requests: `/api/*` → Express routes; everything else → React SPA.

## Prerequisites

- A2 account with Node.js / Passenger enabled.
- PostgreSQL database provisioned; note the connection string.
- SSH access for deployment.

## One-time setup

```bash
# On the server — run all commands from the backend/ directory:
cd backend
npm install --omit=dev
cp .env.example .env
# Edit .env with production DATABASE_URL, JWT_SECRET, etc.
NODE_ENV=production npm run db:migrate
```

## Deploy

```bash
# Local — build both frontend and backend:
npm run deploy:build   # from backend/

# Upload to server (example with rsync):
rsync -avz --exclude node_modules --exclude .env \
  ./  user@yourserver.com:~/public_html/

# On server:
npm install --omit=dev
touch tmp/restart.txt   # Passenger restarts on next request
```

## Environment variables (.env)

```
DATABASE_URL=postgres://user:pass@localhost/eternal_events
DATABASE_URL_TEST=postgres://user:pass@localhost/eternal_events_test
JWT_SECRET=<random 64-char string>
JWT_REFRESH_SECRET=<random 64-char string>
NODE_ENV=production
PORT=3000
FRONTEND_ORIGIN=https://yourdomain.com
```

## Restarting Passenger

```bash
touch backend/tmp/restart.txt
```
Passenger picks up the signal on the next incoming request.
