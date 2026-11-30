# ChiroFlow AI — GitHub and Vercel handoff

## What this package contains

Complete frontend source, the Bun lockfile, environment example, tests, GitHub checks and Vercel settings. No passwords, repository history, installed dependencies or generated build output are included. The two main screens are preserved.

This is a transferable frontend preview, not a finished AI booking system. It has not yet been deployed or tested on your Vercel account.

## 1. Get the app into GitHub

### Recommended: keep Lovable and GitHub in sync

1. In Lovable, open **Project settings → Git**.
2. Connect your GitHub account and follow the prompts to create a new private repository.
3. Wait for the source files to appear in GitHub.

Lovable creates a new repository; it cannot link this project to an existing one. Only an owner or administrator can connect it. I cannot complete that account connection from this chat. Later changes in Lovable sync to the connected branch.

### Alternative: use the downloadable ZIP

1. Download and extract `ChiroFlow-AI-source.zip` on your computer.
2. On GitHub, create a **new private repository** named `chiroflow-ai`.
3. Upload the **contents** of the extracted folder, not the ZIP itself or a wrapper folder. `package.json`, `vite.config.ts` and `vercel.json` must be at the repository's top level.
4. Include hidden files such as `.gitignore`, `.env.example` and `.github/workflows/checks.yml`. Enable hidden-file display on your computer. GitHub's browser uploader may omit hidden folders, so GitHub Desktop is a more reliable option for uploading the complete folder.
5. Commit the files.

This standalone repository does **not** automatically sync back to Lovable. Use the recommended connection instead if you want continued editing in both places. The ZIP is a snapshot; later app changes require a fresh export or Git sync.

## 2. Deploy the frontend to Vercel

1. Sign in to Vercel and choose **Add New → Project**.
2. Import the GitHub repository and authorize access if asked.
3. Leave **Root Directory** at the repository root.
4. Choose **Other** if a framework preset is requested.
5. Use **Node.js 22.x**.
6. Use **Install Command** `bun install --frozen-lockfile` and **Build Command** `bun run build`. These are also saved in `vercel.json`.
7. Leave **Output Directory** unset; do not enter `dist`. TanStack Start includes server-rendered pages, and Nitro automatically chooses Vercel's output format when built there.
8. Leave environment variables empty for this frontend-only preview. Click **Deploy**.
9. Read the deployment log if it fails; retain the actual error instead of changing unrelated settings.

The existing hosting configuration is deliberately preserved: it supports Lovable preview and automatically targets Vercel when built on Vercel. Do not add SPA rewrites or replace the router. Do not copy Lovable internal hosting variables into Vercel.

Commits to the GitHub branch selected by Vercel can trigger new deployments. Lovable's Publish button publishes on Lovable, not on Vercel.

## 3. Verify the Vercel deployment

- Open `/` and check the fictional dashboard.
- Open `/receptionist` directly, then refresh it. Both routes must work.
- Search for Olivia and open her appointment details.
- Send a message: with no service connected, expect a clear connection error, four waiting agents and **no confirmed booking**.
- Clear the conversation and open Settings.
- Check navigation on a phone-sized screen.

These frontend flows and booking-verification safeguards were checked in the Lovable preview. Vercel deployment must still be verified after your account is connected.

## 4. Connect the remaining services later

1. Implement staff login, staff profiles and the three protected tables.
2. Deploy the required Python/FastAPI/LangGraph service separately to Render. It is not included in this source package.
3. Protect sensitive service calls using the staff session. Keep Gemini and Google Calendar credentials on the Python server.
4. Set `VITE_CHIROFLOW_API_URL` in Vercel to the service's actual HTTPS base URL and redeploy. This address is visible to browsers.
5. Allow your Vercel site address in the Python service's CORS settings. Configure any login confirmation/reset redirect URLs for that site.
6. Implement persistent LangGraph state, consent, the two genuine conditional branches, actual 30-minute calendar availability, confirmation, conflict rechecks and verified booking persistence.
7. Test new patients, returning patients, unavailable times, duplicate confirmation attempts, API failures and unauthorized requests before recording the demo.

The current adapter posts to `/receptionist`. Your complete brief specifies `/api/receptionist/chat` and `/api/receptionist/confirm`; reconcile those paths and response formats when implementing the service. Do not assume a service from another prompt will connect unchanged.

## Secret safety

No secrets are included in the ZIP. The Lovable-managed `.gitignore` currently excludes `*.local`, but does not exclude every `.env` variant. Before adding credentials in a standalone checkout, add `.env`, `.env.*`, `!.env.example`, `.vercel/` and `*.tsbuildinfo` to your ignore rules. Never upload actual environment files to GitHub. Add production secrets directly to the relevant hosting service, not the repository.

## Completion status

**Implemented and checked locally:** two frontend screens, navigation, dashboard filters and detail dialogs, disconnected chat, clear conversation, waiting agent indicators, mobile layout, booking-verification unit tests.

**Prepared, not externally verified:** GitHub workflow and Vercel deployment settings.

**Not completed:** account connections, external deployment, staff authentication, live patient database, Python agents, real Calendar integration, verified live booking, final presentation and video.

References: [Lovable Git sync](https://docs.lovable.dev/integrations/git-sync-overview), [external deployment](https://docs.lovable.dev/tips-tricks/external-deployment-hosting).
