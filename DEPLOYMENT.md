> **Open-registration update:** Follow [OPEN-REGISTRATION.md](OPEN-REGISTRATION.md) for signup, database migration and environment variables. It supersedes any staff allowlist or legacy-only key instructions below.

# ChiroFlow AI — Vercel + Supabase redeployment

No new hosting project. Keep your existing Vercel and Supabase projects, GitHub repo and current frontend build settings. Use fictional patient information only. Do not paste keys into chat or commit them.

## 1. Supabase (one SQL script)
1. Open https://supabase.com/dashboard and select your existing project.
2. SQL Editor → New query. Open `supabase/setup.sql` from this ZIP, copy the entire contents and click Run. Expect Success. This creates three new dedicated tables (`chiroflow_patients`, `chiroflow_appointments`, `chiroflow_sessions`); existing tables are untouched. Existing patient/booking records are NOT automatically migrated. The new dashboard starts empty until a test booking is made. RLS and grants restrict direct access to server role; exclusion constraint prevents overlapping appointments.
3. Authentication → Users. Reuse an existing confirmed email/password user, or Add user → Create new user, supply a test email/password, enable Auto Confirm User if available. Disable public signups if not needed. The backend checks a server-side staff email allowlist.
4. Project Settings → API Keys (or Settings → API). Copy the project URL, public anon/publishable key and **legacy service_role JWT key**. The latter is a private key, not the anon key. If legacy keys are not available, the supplied implementation needs adapting to the newer secret key mechanism; do not put a secret key in the frontend.

## 2. OpenAI (reuse your API key)
Go to https://platform.openai.com/api-keys. Use an existing project key or create one. Confirm the project has API billing/credits at https://platform.openai.com/settings/organization/billing/overview. A ChatGPT subscription is not API credit. The default model is `gpt-4.1-mini` (override with an API model that supports Chat Completions JSON mode and temperature). OpenStreetMap Overpass requires no key; no Google Calendar OAuth, Gemini or Render account.

## 3. Vercel environment variables
Open https://vercel.com/dashboard → your existing ChiroFlow project → Settings → Environment Variables. Add missing entries for Production and Preview (as needed). Keep current values for working variables.

| Name | Value |
|---|---|
| VITE_SUPABASE_URL | Existing Supabase URL e.g. https://PROJECT.supabase.co |
| VITE_SUPABASE_ANON_KEY | Existing public anon JWT; OR use existing VITE_SUPABASE_PUBLISHABLE_KEY instead |
| SUPABASE_SERVICE_ROLE_KEY | Private legacy service_role JWT from Supabase |
| STAFF_EMAILS | Exact confirmed staff email(s), comma-separated |
| OPENAI_API_KEY | Your OpenAI API key |

Optional `OPENAI_MODEL` defaults to `gpt-4.1-mini`. If present, `SUPABASE_URL` and `SUPABASE_ANON_KEY` override the corresponding public values on the server; ensure they match the same project. Remove stale overrides or correct them. `VITE_CHIROFLOW_API_URL` is no longer read; delete it or leave it unused. Old Google, Gemini, Render and FRONTEND_ORIGIN variables are not used. Never prefix secret keys with `VITE_`. Redeploy after changes.

## 4. Update GitHub and deploy
1. Extract ZIP. Copy everything inside `ChiroFlow-main` into the root of the existing cloned Git repo (same folder as package.json). Include hidden `.github` and `.env.example` files. Preserve `.git` and your own untracked `.env` files. Do not copy the outer folder into the repository as a subfolder.
2. If you previously committed the Python backend from the Render version, remove the obsolete `backend/` directory from your repo (`git rm -r backend` if tracked). The new ZIP has no Python dependency.
3. In the existing repo:
   ```sh
   git status
   git add -A
   git diff --cached --stat
   git commit -m "Deploy ChiroFlow four-agent workflow on Vercel"
   git push
   ```
   Check that no private .env or credential files are staged before committing. Do not force push.
4. Vercel → project → Deployments. The connected production branch should deploy automatically. Otherwise choose Redeploy on the latest deployment or deploy the correct Git branch. Keep existing project root and Nitro auto-detection. The repository's vercel.json uses `bun install --frozen-lockfile` and `bun run build`; do not set a static output directory. Existing Vercel framework settings should be preserved. If a Cloudflare preset was explicitly forced in Vercel, remove the override; Vercel must run Nitro server output. Enable Fluid compute if available; requests can involve multiple providers.
5. Once Ready, visit `https://YOUR-APP.vercel.app/api/health`. Expect `{"status":"ok"}`. This checks server routing only, not credentials. If 404/HTML, check build logs and confirm server deployment rather than static hosting. See https://vercel.com/docs/frameworks/full-stack/tanstack-start.

## 5. Acceptance test (required before recording demo)
Use future weekday appointments within 90 days, 9 AM–4:30 PM Calgary time. Example date is not fixed; use a date valid on demo day.
1. Sign in using the confirmed allowlisted staff account. Dashboard should display numeric KPIs (zero is valid, not a simulated count).
2. Open AI Receptionist. Type `demo.patient@example.com` (use a fresh fictional email if already registered). Expect Receptionist completed and new patient prompt.
3. Type `Alex Test 4035550101`. Then type `I consent` when asked. Expect Intake completed and a date/time prompt.
4. Type a future weekday e.g. `2026-12-10 10:00` if still in future. Scheduling returns a selectable 30-minute slot. Select and press Confirm selected appointment. All four agents should complete; follow-up text and booking reference appear. Confirm the corresponding record in Supabase Table Editor → chiroflow_appointments and in dashboard Upcoming. No email is sent.
5. Clear conversation, enter the same email. Intake is skipped (Waiting) and the returning route appears in trace. Ask for the exact booked time. The unavailable branch must show alternatives, not the booked slot. Confirm an alternative if desired.
6. In a fresh conversation type `referral`, or type it after the unavailable-slot response. Scheduling fetches live named chiropractic records within 10 km of downtown Calgary from Overpass, ranks/filters using OpenAI and displays actual links and approximate distance. No external availability is claimed. If the public endpoint is unavailable or has no matching listings, the UI reports that rather than inventing records; retry later and verify before recording. No patient details are sent to Overpass.
7. Test logout, unconfirmed or nonallowlisted user, and invalid/occupied slots. Unauthorized API requests should fail. Supabase appointment count should not increase without explicit confirmation.

## Troubleshooting
- Login config missing: set public VITE_SUPABASE variables and redeploy (build-time variables).
- Dashboard 401/403: sign in again; verify user confirmed, STAFF_EMAILS exact, all keys same Supabase project.
- Dashboard 503: run SQL and check service_role key, project URL and Vercel runtime logs.
- AI 503: check Vercel runtime logs for upstream hostname/status; OpenAI 401 means invalid key, 429 often quota/rate limit, 404 may mean model access. No provider error body or patient data is logged by the API handler.
- Referral timeout: public Overpass service has no uptime guarantee. Try again; do not claim success until real results appear.
- A request interrupted during booking can be retried in the same conversation. Database booking key is idempotent; session lock expires after two minutes. If initial turn failed before returning a conversation ID, start again. If follow-up AI fails after a verified booking, the system displays deterministic booking confirmation and marks Follow-up failed.
- Session token expiration: log out and sign in again. No auto refresh or recovery of a conversation after page reload in this MVP.

## Assignment mapping
Four specialized OpenAI calls: Receptionist (identity), Intake (validated contact/consent), Scheduling (availability and referrals), Follow-up (confirmation). The explicit `nodes`/`edges` custom graph is an orchestration framework permitted in the rubric. New/returning routes go to different waiting nodes; available/unavailable routes differ, including alternatives and public directory branch. Tool responses are used to make decisions; the LLM never directly writes arbitrary database records. Booking writes only after selection and explicit confirmation, with conflict prevention and verification. Show UI route trace and Supabase record in demo. No grade guarantee. No diagnosis, actual patient data, clinical certification, payments, email delivery, external clinic booking or multi-clinic support.

## Validation status
Dependency-free Node tests use mocked external services. Full frontend build, real SQL execution, real OpenAI/Overpass requests and live Vercel runtime are not verified in this environment. GitHub Actions tests the installed frontend and backend. The live checklist above is necessary. Do not use this academic MVP with real patient data.
