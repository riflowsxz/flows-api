# Flows APIs

Base REST API built with Express.

## Quick Start

```bash
npm install
npm start
```

Visit `http://localhost:3000/`.

## Lint

```bash
npm run lint
```

Runs ESLint against the project to keep scripts and routes tidy.

## Structure

- `index.js` – Express setup, static serving, route loader
- `api-page/*` – Static docs UI
- `assets/settings.json` – Data that feeds the docs
- `src/api` – Route modules (auto-registered)

## Routes

- `GET /` (alias `/docs`) – Docs UI
- `GET /api/status` – Service status
- `GET|POST /ai/*` – AI helpers (see docs for params)

## Config

Environment variables (optional):
- `WEBHOOK_URL` – Discord webhook for logs
- `PORT` – Defaults to `3000`

## package.json overview

**Scripts**
- `npm start` – run the Express server with the current settings
- `npm run lint` – check source files with ESLint

**Dependencies**
- `express` – HTTP server and routing
- `axios` – outbound HTTP requests used across routes and helpers
- `cors` – enable cross-origin access to the API
- `dotenv` – load environment variables from `.env`
- `chalk` – colorized server logs
- `zod` – lightweight validation (e.g., `/api/status` response structure)

**Dev dependencies**
- `eslint` – linting toolkit

---

MIT License
