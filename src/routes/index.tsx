import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  CalendarDays,
  Users,
  CalendarCheck,
  Clock3,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Sparkles,
  Check,
  UserPlus,
  Search,
  Calendar,
  CircleCheck,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ClinicShell } from "@/components/chiroflow/shell";
import { demoAppointments } from "@/lib/chiroflow/demo";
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
function Dashboard() {
  const [day, setDay] = useState(0);
  const [view, setView] = useState("today");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<(typeof demoAppointments)[number] | null>(null);
  const displayDate = new Date(Date.UTC(2026, 10, 27 + day, 12));
  const dateLabel = displayDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  const rows =
    day === 0
      ? demoAppointments.filter((a) => a.name.toLowerCase().includes(search.toLowerCase()))
      : [];
  return (
    <ClinicShell>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> YOUR CLINIC AT A GLANCE
          </div>
          <h1 className="page-title">A good day starts here.</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Here's what's happening at Evergreen Chiropractic.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 text-xs text-muted-foreground xl:flex">
            <CalendarDays size={15} />
            November 27, 2026
          </span>
          <Button asChild className="h-10">
            <Link to="/receptionist">
              <Sparkles />
              Open AI Receptionist
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            title: "Today's appointments",
            number: "8",
            icon: CalendarDays,
            note: "5 confirmed",
            detail: "3 awaiting confirmation",
            teal: true,
          },
          {
            title: "Total patients",
            number: "124",
            icon: Users,
            note: "+12 this month",
            detail: "Growing your clinic",
            teal: false,
          },
          {
            title: "Upcoming appointments",
            number: "23",
            icon: CalendarCheck,
            note: "Next 7 days",
            detail: "A healthy week ahead",
            teal: true,
          },
          {
            title: "Admin time saved",
            number: "6.5",
            icon: Clock3,
            note: "hours this month",
            detail: "Illustrative estimate",
            teal: false,
          },
        ].map((k) => (
          <div className="panel p-5" key={k.title}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">{k.title}</span>
              <div className={`kpi-icon ${k.teal ? "bg-success-soft text-success" : ""}`}>
                <k.icon size={20} />
              </div>
            </div>
            <div className="mt-3 kpi-number">
              {k.number}
              {k.title === "Admin time saved" && (
                <span className="ml-1 text-base font-normal text-muted-foreground">hrs</span>
              )}
            </div>
            <div className="mt-3 text-[11px] text-success">
              {k.title === "Total patients" && <ArrowUpRight className="mr-1 inline" size={13} />}{" "}
              {k.note}
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">{k.detail}</p>
          </div>
        ))}
      </div>
      <div className="mt-7 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="flex items-center gap-3">
              <h2 className="section-title">Appointments</h2>
              <span className="status-pill neutral">Fictional data</span>
            </div>
            <div className="flex rounded-md border p-0.5">
              <Button
                size="sm"
                variant={view === "today" ? "secondary" : "ghost"}
                onClick={() => {
                  setView("today");
                  setDay(0);
                }}
              >
                Today
              </Button>
              <Button
                size="sm"
                variant={view === "upcoming" ? "secondary" : "ghost"}
                onClick={() => {
                  setView("upcoming");
                  setDay(1);
                }}
              >
                Upcoming
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-muted-foreground" />
              <span className="text-xs font-medium">{dateLabel}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                aria-label="Previous day"
                onClick={() => setDay((d) => d - 1)}
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                aria-label="Next day"
                onClick={() => setDay((d) => d + 1)}
              >
                <ChevronRight />
              </Button>
            </div>
            <div className="relative w-36">
              <Search size={13} className="absolute left-2.5 top-2.5 text-muted-foreground" />
              <Input
                aria-label="Search patients"
                placeholder="Search patients"
                className="h-8 pl-8 text-xs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="appointment-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Time</th>
                  <th>Appointment</th>
                  <th>Status</th>
                  <th>
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className={`patient-avatar ${a.color}`}>{a.initials}</div>
                        <div>
                          <p className="font-medium">{a.name}</p>
                          <p className="mt-1 text-[10px] text-muted-foreground">{a.patient}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="font-medium">{a.time}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">30 min</p>
                    </td>
                    <td>{a.type}</td>
                    <td>
                      <span className={`status-pill ${a.status === "Pending" ? "pending" : ""}`}>
                        {a.status === "Pending" ? (
                          <Clock3 size={11} />
                        ) : (
                          <span className="h-1 w-1 rounded-full bg-current" />
                        )}
                        {a.status}
                      </span>
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        aria-label={`View ${a.name}`}
                        onClick={() => setSelected(a)}
                      >
                        <MoreHorizontal />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && (
              <div className="px-5 py-14 text-center">
                <CalendarDays className="mx-auto mb-3 text-muted-foreground" />
                <p className="font-medium">No appointments to display</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {search
                    ? "No fictional patients match your search."
                    : "No fictional records for this date. Live calendar is not connected."}
                </p>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between border-t px-5 py-4 text-[11px] text-muted-foreground">
            <span>
              {rows.length > 0
                ? `Showing ${rows.length} of 8 fictional appointments`
                : "0 appointments"}
            </span>
            <Button
              variant="link"
              className="h-auto p-0 text-xs text-foreground"
              onClick={() => {
                setView("upcoming");
                setDay(1);
              }}
            >
              View upcoming
              <ArrowRight size={13} />
            </Button>
          </div>
        </section>
        <div className="space-y-6">
          <section className="assistant-banner">
            <div className="mb-5 flex items-center justify-between">
              <div className="assistant-emblem">
                <Sparkles size={31} strokeWidth={1.5} />
              </div>
              <span className="text-[10px] text-sidebar-foreground/60">MEET YOUR NEW TEAMMATE</span>
            </div>
            <h2 className="text-xl font-semibold">
              Less admin.
              <br />
              More patient care.
            </h2>
            <p className="mt-3 text-xs leading-6 text-sidebar-foreground/65">
              A little intelligence goes a long way.
              <br />
              Your AI receptionist takes it from here.
            </p>
            <Button asChild className="mt-5 w-full">
              <Link to="/receptionist">
                Start a conversation
                <ArrowRight />
              </Link>
            </Button>
            <p className="mt-3 flex items-center gap-1.5 text-[10px] text-sidebar-foreground/55">
              <ShieldCheck size={12} />
              Awaiting AI service connection
            </p>
          </section>
          <section className="panel p-5">
            <div className="flex items-center justify-between">
              <h2 className="section-title">Next up</h2>
              <span className="status-pill neutral">Demo</span>
            </div>
            <p className="mt-4 text-[11px] text-muted-foreground">TODAY, 11:30 AM</p>
            <div className="mt-3 flex items-center gap-3">
              <div className="patient-avatar amber">NB</div>
              <div>
                <p className="text-sm font-medium">Noah Bennett</p>
                <p className="mt-1 text-xs text-muted-foreground">Follow-up visit · 30 min</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t pt-4 text-[11px] text-success">
              <CircleCheck size={14} />
              Illustrative confirmed appointment
            </div>
          </section>
        </div>
      </div>
      <section className="mt-7">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="section-title">Recent activity</h2>
          <span className="text-[11px] text-muted-foreground">Fictional booking activity</span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: CalendarCheck,
              title: "Appointment booked",
              text: "Olivia Parker · Initial consultation",
              time: "12 min ago",
              color: "teal",
            },
            {
              icon: UserPlus,
              title: "New patient registered",
              text: "Liam Anderson joined the clinic",
              time: "28 min ago",
              color: "",
            },
            {
              icon: Check,
              title: "Confirmation generated",
              text: "Emma Thompson · November 27",
              time: "45 min ago",
              color: "teal",
            },
          ].map((a) => (
            <div key={a.title} className="panel flex gap-3 p-4">
              <div className={`kpi-icon shrink-0 ${a.color ? "bg-success-soft text-success" : ""}`}>
                <a.icon size={18} />
              </div>
              <div>
                <p className="text-xs font-medium">{a.title}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{a.text}</p>
                <p className="mt-2 text-[10px] text-muted-foreground">{a.time}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
            <DialogDescription>
              Fictional demonstration appointment · Not a live booking
            </DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-2 gap-4 py-4 text-sm">
            <dt className="text-muted-foreground">Appointment</dt>
            <dd>{selected?.type}</dd>
            <dt className="text-muted-foreground">Time</dt>
            <dd>{selected?.time} · 30 minutes</dd>
            <dt className="text-muted-foreground">Email</dt>
            <dd>{selected?.email}</dd>
            <dt className="text-muted-foreground">Demo status</dt>
            <dd>{selected?.status}</dd>
          </dl>
        </DialogContent>
      </Dialog>
    </ClinicShell>
  );
}
