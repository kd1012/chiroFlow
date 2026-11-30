# ChiroFlow AI

Your clinic's intelligent receptionist.

An academic frontend MVP for one fictional chiropractic clinic. Built with React 19, TypeScript, TanStack Start, Tailwind CSS, shadcn/ui and Lucide icons.

## Current scope

- Dashboard at `/`: fictional patients, appointments, search and appointment details.
- AI Receptionist at `/receptionist`: conversation controls, four agent indicators, service-returned appointment options and explicit confirmation.
- Settings shows pending connections. Authentication is not implemented.
- No real AI execution, calendar availability or booking is simulated. Disconnected requests show an error; all agents remain waiting.

The frontend is not the finished university project. Login, protected database tables, the Python/FastAPI/LangGraph service, Gemini, Google Calendar and live booking tests remain to be implemented. It is not a certified healthcare product. Use fictional information only.

## Run locally

Install Node.js 22 and Bun. From the extracted project folder:

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local address printed by the terminal. No credentials are required for this preview.

```sh
bun run test
```

## GitHub and Vercel

See [DEPLOYMENT.md](DEPLOYMENT.md) for GitHub transfer, Vercel settings and deployment checks. The source works independently of the Lovable editor. The Python service will be deployed separately, not inside the frontend.

## Future integration

Copy `.env.example` to `.env.local` only when a real service is ready. `VITE_CHIROFLOW_API_URL` is a public service address, not a secret. Leave it unset for the current disconnected preview. See [the contract notes](src/lib/chiroflow/README.md).

Do not put Gemini keys, calendar credentials, service-role keys or patient data in frontend variables or GitHub. Do not connect a live patient service before implementing staff authentication and authorization. Before adding server secrets, extend your repository's ignore rules for `.env`, `.env.*` (except `.env.example`), `.vercel/` and `*.tsbuildinfo`; the existing Lovable-managed ignore file cannot be changed from chat.
