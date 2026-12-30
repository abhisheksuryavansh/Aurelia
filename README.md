# Aurelia 2027

A habit tracker and planner with a **Next.js** frontend (`frontend/`) and an **Express.js** backend (`backend/`) backed by MongoDB and Brevo email OTPs.

## Project Structure

- `frontend/` — Next.js App Router UI (`http://localhost:3000`), proxies `/api/*` requests to `BACKEND_URL`
- `backend/` — Express.js API server (`http://localhost:4000`), handles auth, email OTPs, sessions, and MongoDB persistence

## Run Locally

### 1. Backend (`backend/`)

```sh
cd backend
cp .env.example .env
# Set MONGODB_URI, SESSION_SECRET, and BREVO_API_KEY (or BREVO_SMTP_USER + BREVO_SMTP_KEY)
npm install
npm run dev
```

### 2. Frontend (`frontend/`)

```sh
cd frontend
cp .env.example .env.local
# Optional: set BACKEND_URL=http://127.0.0.1:4000
npm install
npm run dev
```

## Production Deployment

- Deploy `backend/` to a Node host (Render, Railway, Fly.io, VPS) with `NODE_ENV=production`, `FRONTEND_ORIGIN`, `MONGODB_URI`, `SESSION_SECRET`, and `BREVO_API_KEY`.
- Deploy `frontend/` to Vercel with `BACKEND_URL` pointing to your deployed Express backend URL.
