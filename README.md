# Invoice SaaS

An invoicing backend for small businesses. It creates GST invoices, renders them to PDF in a background worker, stores each version in Cloudflare R2, and delivers them by email and WhatsApp.

The API does the minimum on the request path: validate, calculate, save, queue. Everything slow (PDF rendering, storage, delivery) runs in a BullMQ worker with retries, so a slow PDF or a provider outage never blocks the person creating the invoice.

## How an invoice moves

```
POST /invoice
  → validate (Zod) → calculate totals → assign number INV-000123 → save → queue job
                                                                       │
worker ────────────────────────────────────────────────────────────────┘
  → status pdf_pending
  → render PDF (Puppeteer)
  → upload to R2 as a new version (v1, v2, ...)
  → status pdf_ready, signed download URL
  → email the PDF (Resend), optionally WhatsApp (Twilio)
```

Failed jobs retry 3 times with backoff.

## What's in it

- **Money in integer minor units** (paise or cents), never floats. Supports line discounts (percentage or fixed), GST in basis points, and an explicit rounding adjustment line. The calculation engine has its own unit tests.
- **Sequential invoice numbers** (`INV-000001`), taken from an atomic MongoDB counter so two invoices created at once can't share a number.
- **Versioned PDFs:** regenerating an invoice adds a version instead of overwriting the old file.
- **Production middleware:** request IDs, structured logging, rate limiting, Zod validation and one central error handler.
- **Customers and items** catalogues, plus an audit log model.

## API

All routes are under the configured prefix. Routes marked 🔒 need a bearer token.

| Method | Path | |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Email and password auth |
| POST | `/auth/google` | Google sign-in (currently a mock for local development) |
| POST | `/invoice` 🔒 | Create an invoice and queue its PDF |
| GET | `/invoice` 🔒 | List invoices |
| GET | `/invoice/:id/download` | Download the latest PDF |
| GET, POST | `/items` 🔒 | Item catalogue |
| GET, POST | `/customer` 🔒 | Customers |
| GET | `/health` | Database and Redis status |

## Run it

Needs Node 20+, pnpm, MongoDB and Redis.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm dev:api                     # API with hot reload
pnpm test:api                    # calculation engine tests
```

The worker runs from `apps/api/src/workers/worker.ts`.

Besides the values in `.env.example`, set:

- Cloudflare R2: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`
- Email: `RESEND_API_KEY`
- WhatsApp: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_NUMBER`

## Layout

```
apps/
  api/   Express 5 + TypeScript: controllers, services, models (Mongoose), jobs, workers
  web/   React 19 + Vite front end (login flow so far)
```

Turborepo with pnpm workspaces.

## Status

The backend pipeline works end to end. The web front end is early: sign-in is built, and the invoice screens are next. Google sign-in is mocked, and the download route isn't behind auth yet; both are on the list before production use.

## Stack

TypeScript, Express 5, MongoDB (Mongoose), Redis, BullMQ, Puppeteer, Cloudflare R2 (S3 API), Resend, Twilio WhatsApp, Zod, React 19, Vite, Turborepo.
