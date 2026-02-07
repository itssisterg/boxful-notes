# Boxful

## Overview

Boxful is a mobile-first web app that lets users send 7-day gift notes to loved ones (or themselves). A sender creates a set of 7 themed notes, and a unique shareable link is generated. The recipient visits the link and discovers one new note per day over 7 days, with timezone-aware unlocking at midnight. Notes expire after 8 days. The app has a cozy, plush aesthetic inspired by Jellycat-style soft textures.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack TypeScript Monorepo

The project is a single repository with three main directories:
- `client/` — React frontend (SPA)
- `server/` — Express.js backend (API server)
- `shared/` — Shared types and database schema (used by both client and server)

### Frontend (`client/src/`)

- **Framework**: React 19 with Vite as the build tool and dev server
- **Routing**: `wouter` — lightweight client-side router with three routes:
  - `/` — Home/landing page
  - `/create` — Multi-step gift creation wizard (3 steps: theme selection, note writing, details/send)
  - `/gift/:id` — Recipient view that fetches gift data from API and progressively unlocks boxes
- **Styling**: Tailwind CSS 4 with `@tailwindcss/vite` plugin, plus shadcn/ui components (New York style, using Radix UI primitives). Custom fonts: Fredoka (headings) and Nunito (body).
- **State Management**: Zustand with `persist` middleware for client-side gift creation state. React Query (`@tanstack/react-query`) for server data fetching.
- **Animations**: Framer Motion for transitions, hover effects, and box interactions
- **Key Components**:
  - `Box` — Visual representation of a day's gift box with states (locked, unlocked, opened, expired, filled, empty)
  - `ThemeSelector` — Grid of 9 themes with plush texture background images from `attached_assets/`
  - Theme-specific prompts in `lib/prompts.ts` guide the sender on what to write each day

### Backend (`server/`)

- **Framework**: Express.js running on Node.js with TypeScript (compiled via `tsx` for dev, `esbuild` for production)
- **API Routes** (in `server/routes.ts`):
  - `POST /api/gifts` — Create a new gift (server generates UUID, calculates expiry)
  - `GET /api/gifts/:id` — Fetch a gift by its unique ID
  - `POST /api/analytics/event` — Log analytics events (button clicks, gift creation)
  - Additional analytics endpoints for theme popularity, button clicks, user counts
- **Static Serving**: In production, serves the built Vite output from `dist/public/`. In development, uses Vite middleware with HMR via `server/vite.ts`.
- **SPA Fallback**: All unmatched routes fall through to `index.html` for client-side routing

### Database

- **PostgreSQL** (Neon serverless) via `@neondatabase/serverless` driver
- **ORM**: Drizzle ORM with `drizzle-zod` for schema validation
- **Schema** (in `shared/schema.ts`):
  - `users` — Basic user table (id, username, password) — appears to be scaffolding, not actively used in main flow
  - `gifts` — Core table storing gift data: id (UUID), senderName, recipientName, theme, startDate (ISO string), timezone, notes (JSON array of `{day, content}`), prompts (JSON array of `{day, prompt}`), createdAt, expiresAt (8 days after start)
  - `analyticsEvents` — Event tracking table for usage analytics
- **Migrations**: Use `drizzle-kit push` (`npm run db:push`) to sync schema to database
- **Connection**: Requires `DATABASE_URL` environment variable pointing to PostgreSQL

### Key Design Decisions

1. **Timezone-aware unlocking**: The gift stores the sender's timezone. On the recipient side, box status is computed client-side using `date-fns-tz` by comparing the current date in the recipient's local timezone against the gift's start date. Each day at midnight, a new box becomes available.

2. **Unique links with no authentication**: Each gift gets a UUID. No user accounts are required to send or receive gifts — just share the link. The `users` table exists but isn't part of the core gift flow.

3. **Client-side state persistence**: Zustand with `persist` middleware keeps the gift creation state in localStorage, so users don't lose progress if they navigate away during creation. The store is reset when starting a new gift.

4. **Server-generated IDs and expiry**: The client sends gift data without an ID; the server generates a UUID and calculates the 8-day expiry date. This prevents ID collisions and ensures consistent expiry logic.

5. **Analytics**: Simple session-based analytics using a client-generated session ID stored in localStorage. Events are fire-and-forget POST requests.

### Build Process

- **Development**: `npm run dev` starts the Express server with Vite middleware for HMR
- **Production Build**: `npm run build` runs a custom build script (`script/build.ts`) that:
  1. Builds the Vite client to `dist/public/`
  2. Bundles the server with esbuild to `dist/index.cjs`, externalizing most dependencies except a curated allowlist for faster cold starts
- **Production Start**: `npm start` runs `node dist/index.cjs`

## External Dependencies

- **PostgreSQL (Neon)**: Primary database, connected via `DATABASE_URL` environment variable. Uses `@neondatabase/serverless` driver with `pg` Pool.
- **Google Fonts**: Fredoka and Nunito fonts loaded via Google Fonts CDN in `index.html`
- **Buy Me a Coffee**: Widget script embedded in `index.html` for creator support
- **Replit-specific plugins**: `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner` (dev only)
- **No email service**: Despite the schema mentioning recipient email, there's no email sending integration — gifts are shared via manual link sharing