# Health Companion

## Overview

Full-stack personal health management SPA. pnpm workspace monorepo using TypeScript. Single-user v1 with seeded mock data.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 19 + Vite + Tailwind v4 + shadcn/ui + Wouter + TanStack Query + Recharts + Framer Motion + Leaflet/react-leaflet
- **Backend**: Express 5 + Drizzle ORM + PostgreSQL
- **Validation**: Zod, drizzle-zod
- **API codegen**: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)

## Artifacts

- `artifacts/health-companion` — React SPA (preview path: `/`)
- `artifacts/api-server` — Express API server (mounts at `/api`)

## Application Modules (9 pages)

| Route | Module |
|-------|--------|
| `/` | Dashboard — health summary, next appointment, latest metrics, adherence rate |
| `/appointments` | Appointments — CRUD, filter by status |
| `/labs` | Lab Results — CRUD, filter by status |
| `/prescriptions` | Prescriptions — CRUD, refill requests, reminder times |
| `/adherence` | Medication Adherence — dose logging, per-prescription rates |
| `/pharmacies` | Pharmacy Locator — Leaflet/OpenStreetMap map, search |
| `/care-team` | Care Team Directory — CRUD provider directory |
| `/emergency` | Emergency Medical Profile — blood type, allergies, contacts, insurance |
| `/metrics` | Health Metrics Tracker — log + Recharts charts for BP, weight, blood sugar, heart rate |

## Database Schema (Drizzle ORM)

Tables: `appointments`, `labs`, `prescriptions`, `adherence_logs`, `pharmacies`, `care_team_providers`, `emergency_profiles`, `health_metrics`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run seed` — reseed the database with mock data
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## API Routes

All routes mount under `/api`:
- `GET /api/health`
- `GET /api/dashboard`
- `GET|POST /api/appointments`, `GET|PATCH|DELETE /api/appointments/:id`
- `GET|POST /api/labs`, `GET|PATCH /api/labs/:id`
- `GET|POST /api/prescriptions`, `GET|PATCH /api/prescriptions/:id`
  - `POST /api/prescriptions/:id/refill`
  - `PUT /api/prescriptions/:id/reminders`
- `GET|POST /api/adherence`, `GET /api/adherence/summary`
- `GET|POST /api/pharmacies`, `GET /api/pharmacies/:id`
- `GET|POST /api/care-team`, `GET|PATCH|DELETE /api/care-team/:id`
- `GET|PUT /api/emergency-profile`
- `GET|POST /api/metrics`, `DELETE /api/metrics/:id`, `GET /api/metrics/latest`

## Codegen Config

Orval config at `lib/api-spec/orval.config.ts`:
- React Query hooks → `lib/api-client-react/src/generated/`
- Zod schemas (single mode) → `lib/api-zod/src/generated/api/api.ts`
- Both import from their respective `@workspace/*` packages
