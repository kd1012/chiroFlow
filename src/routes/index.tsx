import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { CalendarDays, Users, CalendarCheck, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ClinicTools, DemoData, type DashboardData } from "@/components/chiroflow/clinic-tools";
import { wall } from "@/lib/chiroflow/clinic-utils.mjs";
import { ClinicShell } from "@/components/chiroflow/shell";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · ChiroFlow AI" },
      {
        name: "description",
        content:
          "Your Evergreen Chiropractic clinic overview: appointments, patients and booking activity.",
      },
      { property: "og:title", content: "ChiroFlow AI — Clinic dashboard" },
      { property: "og:description", content: "A connected overview of your chiropractic clinic." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() { return <ClinicShell><DashboardContent /></ClinicShell>; }
function DashboardContent() {
  const [tab,setTab]=useState<"overview"|"calendar"|"patients"|"analytics">("overview");
  useEffect(()=>{const sync=()=>{const h=window.location.hash.slice(1);setTab(h==="calendar"||h==="patients"||h==="analytics"?h:"overview");};sync();window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync);},[]);
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("today");
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const base = "/api";
    if (!base) { setError("AI service is not configured."); return; }
    fetch(`${base.replace(/\/$/, "")}/dashboard`, { headers: { Authorization: `Bearer ${sessionStorage.getItem("chiroflow_token") ?? ""}` }, signal: controller.signal })
      .then(async r => { if (!r.ok) throw new Error("Unable to load clinic records. Sign in again if your session expired."); return r.json(); })
      .then(d => { setData(d); setError(""); })
      .catch(e => { if (!controller.signal.aborted) setError(e.message); });
    return () => controller.abort();
  }, [refresh]);
  const today = wall(Date.now()).slice(0,10);
  const appointments = data?.appointments ?? [];
  const patients = data?.patients ?? [];
  const name = (id: string) => { const p = patients.find(p => p.id === id); return p ? `${p.first_name} ${p.last_name}` : "Patient"; };
  const rows = appointments.filter(a => a.status === "confirmed" && (view === "today" ? a.appointment_date === today : a.start_time && new Date(a.start_time) > new Date()) && name(a.patient_id).toLowerCase().includes(search.toLowerCase()));
  const upcoming = appointments.filter(a => a.status === "confirmed" && new Date(a.start_time) > new Date());
  const format = (s: string) => new Date(s).toLocaleString("en-CA", { timeZone: "America/Edmonton", dateStyle: "medium", timeStyle: "short" });
  return <>
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs text-muted-foreground">YOUR CLINIC AT A GLANCE</p><h1 className="page-title mt-2">A good day starts here.</h1><p className="mt-2 text-sm text-muted-foreground">Evergreen Chiropractic · Calgary time · fictional patients only</p></div><Button asChild><Link to="/receptionist"><Sparkles/>Open AI Receptionist<ArrowRight/></Link></Button></div>
    {error && <div role="alert" className="panel mb-5 p-4 text-destructive">{error} <Button variant="outline" onClick={()=>setRefresh(x=>x+1)}>Retry</Button></div>}
    <div className="mb-5 flex flex-wrap gap-2">{(["overview","calendar","patients","analytics"] as const).map(t=><Button key={t} variant={tab===t?"secondary":"outline"} onClick={()=>{setTab(t);window.location.hash=t;}}>{t[0].toUpperCase()+t.slice(1)}</Button>)}<Button variant="ghost" onClick={()=>setRefresh(x=>x+1)}>Refresh records</Button></div>
    {data&&tab!=="overview"?<ClinicTools data={data} tab={tab} refresh={()=>setRefresh(x=>x+1)}/>:tab!=="overview"?<p>Loading clinic records…</p>:<>
    {data&&<div className="mb-5"><DemoData refresh={()=>setRefresh(x=>x+1)}/></div>}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{[{title:"Today's appointments", value:appointments.filter(a=>a.appointment_date===today&&a.status==="confirmed").length,icon:CalendarDays},{title:"Registered patients",value:patients.length,icon:Users},{title:"Upcoming appointments",value:upcoming.length,icon:CalendarCheck}].map(k=><div key={k.title} className="panel p-5"><div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">{k.title}</span><div className="kpi-icon"><k.icon size={20}/></div></div><div className="kpi-number mt-3">{data ? k.value : "—"}</div></div>)}</div>
    <section className="panel mt-7 overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 p-5"><h2 className="section-title">Verified appointments</h2><div className="flex gap-2"><Button variant={view === "today" ? "secondary":"ghost"} onClick={()=>setView("today")}>Today</Button><Button variant={view === "upcoming" ? "secondary":"ghost"} onClick={()=>setView("upcoming")}>Upcoming</Button><Button variant="outline" onClick={()=>setRefresh(x=>x+1)}>Refresh</Button></div><Input className="max-w-xs" placeholder="Search patients" aria-label="Search patients" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="overflow-x-auto"><table className="appointment-table"><thead><tr><th>Patient</th><th>Appointment (Calgary)</th><th>Status</th></tr></thead><tbody>{rows.map(a=><tr key={a.id}><td>{name(a.patient_id)}</td><td>{format(a.start_time)}</td><td><span className="status-pill">Confirmed</span></td></tr>)}</tbody></table></div>{!rows.length && <p className="p-8 text-center text-sm text-muted-foreground">{data ? "No matching appointments." : error ? "Records unavailable." : "Loading clinic records…"}</p>}</section>
    <section className="panel mt-7 p-5"><h2 className="section-title">Recent booking activity</h2>{[...appointments].sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,5).map(a=><div key={a.id} className="flex items-center gap-3 border-b py-4"><div className="kpi-icon"><CalendarCheck size={18}/></div><div><p className="text-sm font-medium">{name(a.patient_id)} · Appointment {a.status}</p><p className="text-xs text-muted-foreground">{format(a.start_time)}</p></div></div>)}{!appointments.length && <p className="mt-4 text-sm text-muted-foreground">No verified booking activity to display.</p>}</section>
    </>}
  </>;
}
