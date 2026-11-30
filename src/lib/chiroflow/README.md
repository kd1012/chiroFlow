# Future clinic service contract

This is a frontend-only preview. Dashboard fixtures are fictional; no authentication, AI execution, calendar lookup or booking is simulated. Settings shows pending connections.

A later authenticated integration can set `VITE_CHIROFLOW_API_URL` to the FastAPI base URL. POST `/receptionist` receives `{ conversationId, message }` or `{ conversationId, confirmedOptionId }` and returns `WorkflowResult` from `api.ts`. The service must validate staff authorization, maintain LangGraph conversation state, implement its four nodes and conditional edges, collect consent, provide actual 30-minute Calendar options, recheck the selected option before creation, and return a verified database appointment ID and Google event ID. No provider credentials may reach the browser. Do not use real patient data or expose the service publicly before adding authentication.

The UI offers confirmation only for service-returned options and rejects booking outcomes without verification. The current endpoint adapter has no auth tokens because authentication is intentionally deferred to the next implementation step.
