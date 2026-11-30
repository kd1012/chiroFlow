import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Send,
  Trash2,
  Bot,
  UserRound,
  ClipboardList,
  CalendarDays,
  MailCheck,
  Circle,
  Check,
  LoaderCircle,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Plug,
  Clock3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ClinicShell } from "@/components/chiroflow/shell";
import {
  requestWorkflow,
  verifiedBooking,
  type WorkflowResult,
  type AgentName,
} from "@/lib/chiroflow/api";
import { toast } from "sonner";
const agents = [
  { name: "Receptionist", icon: UserRound, description: "Patient identification" },
  { name: "Intake", icon: ClipboardList, description: "Registration & consent" },
  { name: "Scheduling", icon: CalendarDays, description: "Calendar availability" },
  { name: "Follow-up", icon: MailCheck, description: "Booking confirmation" },
] as const;
export const Route = createFileRoute("/receptionist")({
  head: () => ({
    meta: [
      { title: "AI Receptionist · ChiroFlow AI" },
      {
        name: "description",
        content:
          "ChiroFlow AI receptionist workspace for patient intake and verified clinic appointments.",
      },
      { property: "og:title", content: "ChiroFlow AI — AI Receptionist" },
      {
        property: "og:description",
        content: "Patient intake, scheduling and appointment confirmation in one conversation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Receptionist,
});
function Receptionist() {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<WorkflowResult | null>(null);
  const [selection, setSelection] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const baseUrl = "/api";
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, loading]);
  async function submit(confirmedOptionId?: string) {
    const message = input.trim();
    if (!confirmedOptionId && !message) {
      setError("Enter a patient message before sending.");
      return;
    }
    if (message.length > 2000) {
      setError("Please keep your message under 2,000 characters.");
      return;
    }
    if (!confirmedOptionId) {
      setMessages((m) => [...m, { role: "user", text: message }]);
      setInput("");
    }
    setError("");
    setLoading(true);
    try {
      const response = await requestWorkflow(baseUrl ?? "", {
        conversationId: result?.conversationId ?? null,
        ...(confirmedOptionId ? { confirmedOptionId } : { message }),
      });
      setResult(response);
      setSelection("");
      setMessages((m) => [...m, { role: "assistant", text: response.message }]);
      if (verifiedBooking(response.booking))
        toast.success("Your appointment is verified and confirmed.");
    } catch (e) {
      const text =
        e instanceof Error ? e.message : "Unable to reach the AI service. No booking is confirmed.";
      setError(text);
      toast.error("Request not completed");
    } finally {
      setLoading(false);
    }
  }
  const completed = agents.filter((a) => result?.agents[a.name] === "Completed").length;
  return (
    <ClinicShell>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 text-[11px] text-muted-foreground">YOUR INTELLIGENT FRONT DESK</div>
          <h1 className="page-title">AI Receptionist</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            A thoughtful welcome. A seamless next step.
          </p>
        </div>
        <span className={`status-pill ${baseUrl ? "" : "neutral"}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {baseUrl ? "Service configured" : "AI service not connected"}
        </span>
      </div>
      <div className="chat-layout">
        <div className="space-y-6">
          <section className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b p-5">
              <div className="flex items-center gap-3">
                <div className="kpi-icon bg-success-soft text-success">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold">Clinic conversation</h2>
                  <p className="mt-1 text-[11px] text-muted-foreground">Evergreen Chiropractic</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Clear conversation"
                title="Clear conversation"
                disabled={loading}
                onClick={() => {
                  setMessages([]);
                  setResult(null);
                  setSelection("");
                  setError("");
                  setInput("");
                  toast.info("Conversation cleared.");
                }}
              >
                <Trash2 />
              </Button>
            </div>
            <div className="chat-messages" aria-live="polite">
              {messages.length === 0 ? (
                <div className="m-auto max-w-sm py-8 text-center">
                  <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-xl bg-success-soft text-success">
                    <Sparkles size={30} />
                  </div>
                  <h3 className="text-xl font-semibold">
                    Every great visit starts
                    <br />
                    with a conversation.
                  </h3>
                  <p className="mt-3 text-xs leading-6 text-muted-foreground">
                    Patient intake · Appointment scheduling · Follow-up
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {["I’m a new patient", "I’d like to book a visit"].map((text) => (
                      <Button
                        key={text}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setInput(text);
                          setError("");
                        }}
                      >
                        {text}
                        <ArrowRight size={12} />
                      </Button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m, i) => (
                  <div key={i} className={`chat-bubble ${m.role === "user" ? "user" : ""}`}>
                    <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold text-muted-foreground">
                      {m.role === "user" ? <UserRound size={12} /> : <Bot size={12} />}{" "}
                      {m.role === "user" ? "PATIENT" : "CHIROFLOW AI"}
                    </div>
                    <p className="whitespace-pre-wrap text-sm">{m.text}</p>
                  </div>
                ))
              )}
              {loading && (
                <div
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                  role="status"
                >
                  <LoaderCircle className="animate-spin" size={15} />
                  Contacting the clinic service…
                </div>
              )}
              <div ref={end} />
            </div>
            {error && (
              <div
                role="alert"
                className="mx-5 mb-4 flex items-start gap-2 rounded-md border border-destructive/25 bg-destructive/5 p-3 text-xs leading-5 text-destructive"
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}
            <form
              className="border-t p-5"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <div className="flex items-center gap-3">
                <Input
                  aria-label="Patient message"
                  placeholder="Type a patient message…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  className="h-11 bg-background"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="h-11 w-11 shrink-0"
                  aria-label="Send message"
                  disabled={loading}
                >
                  {loading ? <LoaderCircle className="animate-spin" /> : <Send />}
                </Button>
              </div>
              <div className="mt-3 flex justify-between gap-2 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <ShieldCheck size={12} />
                  Fictional patient information only
                </span>
                <span>30-minute appointments</span>
              </div>
            </form>
          </section>
          <section className="panel p-5">
            <div className="flex items-center gap-2">
              <CalendarDays size={18} className="text-success" />
              <h2 className="section-title">Appointment availability</h2>
            </div>
            {result?.options.length ? (
              <>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {result.options.map((option) => (
                    <Button
                      key={option.id}
                      variant={selection === option.id ? "secondary" : "outline"}
                      className="h-auto justify-start whitespace-normal py-3 text-left"
                      onClick={() => setSelection(option.id)}
                    >
                      <CalendarDays />
                      <span>
                        {new Date(option.start).toLocaleString("en-CA", { timeZone: "America/Edmonton" })}
                        <span className="mt-1 block text-[10px] text-muted-foreground">
                          {option.alternative ? "Alternative time" : "Available appointment"} · 30
                          minutes
                        </span>
                      </span>
                      {selection === option.id && <Check />}
                    </Button>
                  ))}
                </div>
                <Button
                  className="mt-4"
                  disabled={!selection || loading}
                  onClick={() => void submit(selection)}
                >
                  <Check />
                  Confirm selected appointment
                </Button>
                <p className="mt-2 text-xs text-muted-foreground">
                  Availability will be rechecked before booking.
                </p>
              </>
            ) : (
              <div className="mt-5 flex items-center gap-4 rounded-md bg-background p-5">
                <div className="kpi-icon">
                  <Clock3 size={20} />
                </div>
                <div>
                  <p className="text-xs font-medium">
                    {baseUrl ? "Awaiting patient request" : "No live availability yet"}
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    {baseUrl
                      ? "Available times will appear after the scheduling agent checks the calendar."
                      : "The booking service is not connected."}
                  </p>
                </div>
              </div>
            )}
            {result?.referrals?.length ? <div className="mt-4 space-y-2"><h3 className="font-semibold">Nearby referral options</h3><p className="text-xs text-muted-foreground">OpenStreetMap contributors · Approximate straight-line distance from downtown Calgary · Availability not verified.</p>{result.referrals.map(r=><a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="block rounded-md border p-3 text-sm hover:bg-muted">{r.name} · {r.distanceKm} km ↗</a>)}</div> : null}
            {result?.booking && verifiedBooking(result.booking) && (
              <div className="mt-4 rounded-md bg-success-soft p-4 text-success">
                <p className="flex items-center gap-2 font-semibold">
                  <Check size={18} />
                  Appointment confirmed
                </p>
                <p className="mt-2 text-sm">{result.booking.confirmation}</p>
              </div>
            )}
          </section>
        </div>
        <aside className="space-y-6">
          <section className="panel p-5">
            <div className="flex items-center justify-between">
              <h2 className="section-title">Agent workflow</h2>
              <span className="text-xs text-muted-foreground">{completed} / 4</span>
            </div>
            <div className="mt-4 flex gap-1.5" aria-label={`${completed} of 4 agents completed`}>
              {agents.map((a) => (
                <span
                  key={a.name}
                  className={`h-1.5 flex-1 rounded-full ${result?.agents[a.name] === "Completed" ? "bg-primary" : "bg-muted"}`}
                />
              ))}
            </div>
            {result?.trace?.length ? <p className="mt-3 text-xs text-muted-foreground">Latest route: {result.trace.slice(-3).map(t=>`${t.node}: ${t.edge}`).join(" → ")}</p> : null}
            <div className="mt-2">
              {agents.map((a) => {
                const status = result?.agents[a.name as AgentName] ?? "Waiting";
                return (
                  <div className="agent-row" key={a.name}>
                    <div className="kpi-icon h-9 w-9 shrink-0">
                      <a.icon size={17} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium">{a.name} Agent</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">{a.description}</p>
                    </div>
                    <span
                      className={`text-[10px] ${status === "Failed" ? "text-destructive" : status === "Completed" ? "text-success" : "text-muted-foreground"}`}
                    >
                      {status === "Processing" ? (
                        <LoaderCircle className="mb-1 animate-spin" size={13} />
                      ) : status === "Completed" ? (
                        <Check className="mb-1" size={13} />
                      ) : (
                        <Circle className="mb-1" size={10} />
                      )}{" "}
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
          <section className="panel p-5">
            <h2 className="section-title">Patient details</h2>
            {result?.patient ? (
              <div className="mt-4">
                <p className="font-medium">{result.patient.name}</p>
                <span className="status-pill neutral mt-2">
                  {result.patient.kind === "new" ? "New patient" : "Returning patient"}
                </span>
              </div>
            ) : (
              <div className="mt-5 text-center">
                <UserRound className="mx-auto text-muted-foreground" size={25} />
                <p className="mt-3 text-xs text-muted-foreground">No patient identified</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  Awaiting receptionist agent
                </p>
              </div>
            )}
          </section>
          <div className="flex gap-3 px-1 text-muted-foreground">
            <Plug size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium">{baseUrl ? "Verified booking workflow" : "Connection pending"}</p>
              <p className="mt-1 text-[11px] leading-5">
                Agent statuses reflect completed server steps. No appointment is booked until verified by the clinic service.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </ClinicShell>
  );
}
