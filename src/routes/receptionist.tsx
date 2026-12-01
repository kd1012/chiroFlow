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
  const [traceFilter, setTraceFilter] = useState("All");
  const end = useRef<HTMLDivElement>(null);
  const baseUrl = "/api";
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, loading]);
  async function submit(confirmedOptionId?: string) {
    if (loading) return;
    const message = input.trim();
    if (!confirmedOptionId && /^(?:confirm|confirm appointment|confirm booking|confirm cancellation|confirm reschedule|yes,? book it)[.!]?$/i.test(message)) {
      if (result?.managementAction === "cancel" && /confirm (?:booking|appointment|reschedule)|book it/i.test(message)) { setError("This is a cancellation request. Use Confirm cancellation or type confirm cancellation."); return; }
      if (result?.managementAction !== "cancel" && /confirm cancellation/i.test(message)) { setError("No cancellation is currently offered."); return; }
      if (selection || result?.options.length === 1) confirmedOptionId = selection || result?.options[0]?.id;
      else { setError("Select one offered appointment before confirming."); return; }
      setInput("");
    }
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
      setSelection(response.options.length === 1 ? response.options[0]?.id ?? "" : "");
      setMessages((m) => [...m, { role: "assistant", text: response.message }]);
      if (verifiedBooking(response.booking))
        toast.success(response.booking?.action === "cancelled" ? "Cancellation verified." : response.booking?.action === "rescheduled" ? "Rescheduling verified." : "Your appointment is verified and confirmed.");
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
  const skipped = agents.filter((a) => result?.agents[a.name] === "Skipped").length;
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
                  setTraceFilter("All");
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
                    {["My email is chiroflow.sample.1@example.com", "I’d like to book a visit", "referral"].map((text) => (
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
                  <div key={i} className={`chat-bubble shrink-0 ${m.role === "user" ? "user" : ""}`}>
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
              {!loading && (result?.options.length || result?.referrals?.length || result?.booking) ? (
          <section className="shrink-0 rounded-lg border bg-card p-4">
            <div className="flex items-center gap-2">
              <CalendarDays size={18} className="text-success" />
              <h2 className="section-title">Appointment availability</h2>
            </div>
            {result?.options.length ? (
              <>
                <div className="mt-4 grid gap-3">
                  {result.options.map((option) => (
                    <Button
                      key={option.id}
                      variant={selection === option.id ? "secondary" : "outline"}
                      className="h-auto justify-start whitespace-normal py-3 text-left"
                      disabled={loading}
                      onClick={() => setSelection(option.id)}
                    >
                      <CalendarDays />
                      <span>
                        {new Date(option.start).toLocaleString("en-CA", { timeZone: "America/Edmonton", dateStyle: "medium", timeStyle: "short" })}
                        <span className="mt-1 block text-[10px] text-muted-foreground">
                          {result.managementAction === "cancel" ? "Existing booking to cancel" : option.alternative ? "Alternative time" : "Available appointment"} · 30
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
                  {result.managementAction === "cancel" ? "Confirm cancellation" : result.managementAction === "reschedule" ? "Confirm reschedule" : "Confirm selected appointment"}
                </Button>
                <p className="mt-2 text-xs text-muted-foreground">
                  {result.managementAction === "cancel" ? "The appointment will be verified before cancellation." : "Availability will be rechecked before the booking is saved."}
                </p>
              </>
            ) : (
              <div className="mt-5 flex items-center gap-4 rounded-md bg-background p-5">
                <div className="kpi-icon">
                  <Clock3 size={20} />
                </div>
                <div>
                  <p className="text-xs font-medium">
                    {baseUrl ? "No appointment currently offered" : "No live availability yet"}
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    {baseUrl
                      ? "Available times will appear after the scheduling agent checks the calendar."
                      : "The booking service is not connected."}
                  </p>
                </div>
              </div>
            )}
            {result?.referrals?.length ? <div className="mt-4 space-y-2"><h3 className="font-semibold">Nearby referral options</h3><p className="text-xs text-muted-foreground"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">© OpenStreetMap contributors</a> · Approximate straight-line distance from downtown Calgary · Availability not verified.</p>{result.referrals.map(r=><a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="block rounded-md border p-3 text-sm hover:bg-muted">{r.name} · {r.distanceKm} km ↗ {r.retrievedAt && <span className="block text-xs text-muted-foreground">{r.cached ? "Cached · " : "Retrieved · "}{new Date(r.retrievedAt).toLocaleString()}</span>}</a>)}</div> : null}
            {result?.booking && verifiedBooking(result.booking) && (
              <div className="mt-4 rounded-md bg-success-soft p-4 text-success">
                <p className="flex items-center gap-2 font-semibold">
                  <Check size={18} />
                  {result.booking.action === "cancelled" ? "Appointment cancelled" : result.booking.action === "rescheduled" ? "Appointment rescheduled" : "Appointment confirmed"}
                </p>
                <p className="mt-2 text-sm">{result.booking.confirmation}</p>
              </div>
            )}
          </section>
              ) : null}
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
            {result && !loading && !result.booking && <div className="flex flex-wrap gap-2 border-t px-5 py-3">{(result.managementAction ? ["discard changes"] : result.options.length ? ["Find the earliest available appointment", "referral"] : result.patient ? ["Earliest available appointment", "I prefer mornings next week", "Reschedule my appointment", "Cancel my appointment", "referral"] : result.message.includes("consent") ? ["I consent", "I do not consent"] : ["referral"]).map(text=><Button key={text} type="button" size="sm" variant="outline" onClick={()=>setInput(text)}>{text}</Button>)}</div>}
            {result?.booking && <div className="border-t px-5 py-3"><Button variant="outline" onClick={()=>{setMessages([]);setResult(null);setTraceFilter("All");setSelection("");setError("");setInput("");}}>Start a new conversation</Button></div>}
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
                  disabled={loading || !!result?.booking}
                  className="h-11 bg-background"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="h-11 w-11 shrink-0"
                  aria-label="Send message"
                  disabled={loading || !!result?.booking}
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
        </div>
        <aside className="space-y-6">
          <section className="panel p-5">
            <div className="flex items-center justify-between">
              <h2 className="section-title">Agent workflow</h2>
              <span className="text-xs text-muted-foreground">{completed} completed · {skipped} skipped</span>
            </div>
            <div className="mt-4 flex gap-1.5" aria-label={`${completed} completed, ${skipped} skipped`}>
              {agents.map((a) => (
                <span
                  key={a.name}
                  className={`h-1.5 flex-1 rounded-full ${result?.agents[a.name] === "Completed" ? "bg-primary" : result?.agents[a.name] === "Skipped" ? "bg-muted-foreground/40" : "bg-muted"}`}
                />
              ))}
            </div>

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
            <h2 className="section-title">Workflow inspector</h2>
            <p className="mt-2 text-xs text-muted-foreground">Actual recorded server steps, not simulated agent activity. Select a node to inspect its events. Latest 40 steps.</p>
            {result?.trace?.length ? <><div className="my-3 flex flex-wrap items-center gap-1 text-xs"><Button variant={traceFilter==="All"?"secondary":"outline"} size="sm" onClick={()=>setTraceFilter("All")}>All steps</Button>{agents.map(a=><button key={a.name} type="button" aria-pressed={traceFilter===a.name} onClick={()=>setTraceFilter(a.name)} className={`rounded border px-2 py-1 ${traceFilter===a.name?"ring-2 ring-primary":""} ${result.agents[a.name]==="Completed"?"bg-success-soft text-success":"text-muted-foreground"}`}>{a.name} · {result.agents[a.name]}</button>)}</div><div className="mb-3 space-y-2 rounded-lg border p-3 text-center text-xs"><div className="rounded bg-success-soft p-2 font-medium">Receptionist</div><div className="text-muted-foreground">↓ Patient identification</div><div className="grid grid-cols-2 gap-2"><div className={`rounded border p-2 ${result.trace.some(t=>t.edge==="new")?"border-primary bg-success-soft":"opacity-60"}`}>New → Intake</div><div className={`rounded border p-2 ${result.trace.some(t=>t.edge==="returning")?"border-primary bg-success-soft":"opacity-60"}`}>Returning → Skip intake</div></div><div className="text-muted-foreground">↓</div><div className={`rounded border p-2 font-medium ${result.agents.Scheduling==="Completed"?"bg-success-soft":"opacity-60"}`}>Scheduling</div><div className="grid grid-cols-2 gap-2"><div className={`rounded border p-2 ${result.trace.some(t=>["available","preferences"].includes(t.edge))?"border-primary bg-success-soft":"opacity-60"}`}>Free slot → Offer</div><div className={`rounded border p-2 ${result.trace.some(t=>t.edge==="unavailable")?"border-primary bg-success-soft":"opacity-60"}`}>Conflict → Alternatives</div></div><div className="text-muted-foreground">↓ Explicit confirmation</div><div className={`rounded border p-2 font-medium ${result.agents["Follow-up"]==="Completed"?"bg-success-soft":"opacity-60"}`}>Follow-up</div></div><div className="space-y-2 rounded-lg border p-3"><p className="text-xs font-semibold">Conditional decisions</p><p className="text-xs">Patient: {result.trace.some(t=>t.edge==="returning")?"Returning — intake skipped":result.trace.some(t=>t.edge==="new")?"New — intake required":"Not identified"}</p><p className="text-xs">Availability: {result.trace.some(t=>t.edge==="unavailable")?"Conflict — alternatives searched":result.trace.some(t=>["available","preferences"].includes(t.edge))?"Available options offered":"Not checked"}</p></div><ol className="mt-4 max-h-80 space-y-3 overflow-auto" aria-label="Execution timeline">{result.trace.filter(t=>traceFilter==="All"||t.node===traceFilter||(traceFilter==="Scheduling"&&["Alternatives","Referral","AwaitScheduling"].includes(t.node))||(traceFilter==="Intake"&&t.node==="AwaitIntake")).map((t,i)=><li key={i} className="border-l-2 border-primary pl-3"><div className="flex justify-between gap-2 text-xs font-medium"><span>{t.node}</span>{t.durationMs!==undefined&&<span className="text-muted-foreground">{t.durationMs} ms</span>}</div><p className="text-xs text-muted-foreground">{({new:"New patient — run intake",returning:"Existing patient — bypass intake",available:"Requested slot available",unavailable:"Conflict — search alternatives",preferences:"Preference search returned free slots",offer:"Alternative slots offered",registered:"Patient record saved",booked:"Booking verified",cancelled:"Cancellation verified",rescheduled:"Rescheduling verified",manage_choose:"Choose existing booking",manage_selected:"Existing booking selected",manage_conflict:"Change not confirmed — refresh",listed:"External directory records selected",listed_fallback:"Directory retrieved — nearest results (AI ranking unavailable)",error:"External directory unavailable",consent:"Awaiting explicit consent",done:"Workflow ended"} as Record<string,string>)[t.edge]??t.edge.replaceAll("_"," ")}</p></li>)}</ol></>:<p className="mt-4 text-xs text-muted-foreground">Send a message to see the actual execution path.</p>}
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
