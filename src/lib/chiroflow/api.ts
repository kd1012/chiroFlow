export type AgentStatus = "Waiting" | "Processing" | "Completed" | "Failed";
export type AgentName = "Receptionist" | "Intake" | "Scheduling" | "Follow-up";
export type AppointmentOption = { id: string; start: string; end: string; alternative: boolean };
export type WorkflowResult = {
  conversationId: string;
  message: string;
  agents: Record<AgentName, AgentStatus>;
  patient: { name: string; kind: "new" | "returning" } | null;
  options: AppointmentOption[];
  referrals?: { id: string; name: string; distanceKm: number; url: string }[];
  trace?: { node: string; edge: string }[];
  booking: { id: string; verified: boolean; confirmation: string } | null;
};
export function verifiedBooking(booking: WorkflowResult["booking"]) {
  return Boolean(booking?.verified && booking.id);
}
export async function requestWorkflow(
  baseUrl: string,
  body: { conversationId: string | null; message?: string; confirmedOptionId?: string },
): Promise<WorkflowResult> {
  if (!baseUrl)
    throw new Error(
      "The AI service is not connected. No agents have run and no appointment has been booked.",
    );
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/receptionist`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionStorage.getItem("chiroflow_token") ?? ""}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(90000),
  });
  if (!response.ok)
    throw new Error(`The AI service returned ${response.status}. ${await response.text()}`);
  const data: unknown = await response.json();
  if (
    typeof data !== "object" ||
    data === null ||
    !("message" in data) ||
    !("agents" in data) ||
    !("options" in data) ||
    !("conversationId" in data)
  )
    throw new Error(
      "The AI service returned an incomplete response. No booking has been verified.",
    );
  const result = data as WorkflowResult;
  if (
    !Array.isArray(result.options) ||
    typeof result.message !== "string" ||
    typeof result.conversationId !== "string" ||
    !result.agents ||
    !["Receptionist", "Intake", "Scheduling", "Follow-up"].every((name) =>
      ["Waiting", "Processing", "Completed", "Failed"].includes(result.agents[name as AgentName]),
    )
  )
    throw new Error("The AI service returned an invalid workflow response.");
  if (result.booking && !verifiedBooking(result.booking))
    throw new Error("The booking could not be verified in Supabase. It is not confirmed.");
  return result;
}
