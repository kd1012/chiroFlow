> **Open-registration update:** Follow [OPEN-REGISTRATION.md](OPEN-REGISTRATION.md) for signup, database migration and environment variables. It supersedes any staff allowlist or legacy-only key instructions below.

# ChiroFlow AI

Your clinic's intelligent receptionist. Academic single-clinic SaaS MVP for fictional patient data only.

**Start with [DEPLOYMENT.md](DEPLOYMENT.md).** One existing Vercel project serves the existing TanStack Start / React UI and same-origin API. Supabase handles authentication, appointments, patients and persistent workflow state. OpenAI supplies four specialized AI agents; OpenStreetMap provides real directory listings for referrals. No Render, Python, Gemini, Calendar OAuth, additional hosting or API gateway is needed.

- `src/server.ts`: existing server entry, now dispatching `/api/*`.
- `src/lib/chiroflow/workflow.server.mjs`: explicit custom graph executor and conditional edges (the assignment permits custom code).
- `src/lib/chiroflow/backend.server.mjs`: OpenAI, Supabase, Overpass and authenticated API tools.
- `supabase/setup.sql`: non-destructive new dedicated tables; no migration of existing records.
- `tests/workflow.test.mjs`: dependency-free Node tests with mocked providers.

Run `node --test tests/*.test.mjs` (Node 22), `bun install --frozen-lockfile`, `bun run test`, `bun run build`. GitHub Actions runs the backend and frontend checks. Local provider integration and production build remain unverified; see TEST-RESULTS.txt and deployment acceptance checks.
