import { Link, useLocation } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  Activity,
  LayoutDashboard,
  Sparkles,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronDown,
  ShieldCheck,
  ArrowUpRight,
  Plug,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
export function BrandMark() {
  return (
    <div className="brand-mark">
      <Activity size={33} strokeWidth={2.5} />
    </div>
  );
}
export function ClinicShell({ children }: { children: ReactNode }) {
  const path = useLocation().pathname;
  const [mobile, setMobile] = useState(false);
  const [settings, setSettings] = useState(false);
  const [notifications, setNotifications] = useState(false);
  return (
    <div className="workspace">
      {mobile && (
        <div
          className="fixed inset-0 z-20 bg-foreground/40 md:hidden"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <div className="brand">
          <BrandMark />
          <span>
            ChiroFlow<span className="brand-ai">AI</span>
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto md:hidden"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X />
          </Button>
        </div>
        <p className="mt-3 ml-1 text-[11px] text-sidebar-foreground/55">
          Your clinic's intelligent receptionist.
        </p>
        <div className="mt-9 border-b border-sidebar-foreground/10 pb-6">
          <p className="px-4 text-[9px] font-semibold text-sidebar-foreground/45">WORKSPACE</p>
          <nav className="mt-3 space-y-2">
            <Link
              to="/"
              className={`nav-link ${path === "/" ? "active" : ""}`}
              onClick={() => setMobile(false)}
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Link>
            <Link
              to="/receptionist"
              className={`nav-link ${path === "/receptionist" ? "active" : ""}`}
              onClick={() => setMobile(false)}
            >
              <Sparkles size={18} />
              AI Receptionist
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
            </Link>
          </nav>
        </div>
        <div className="mt-6">
          <p className="px-4 text-[9px] font-semibold text-sidebar-foreground/45">MANAGE</p>
          <Button
            variant="ghost"
            className="mt-3 w-full justify-start px-4 text-sidebar-foreground/65"
            onClick={() => setSettings(true)}
          >
            <Settings />
            Settings
          </Button>
        </div>
        <div className="mt-auto pt-20">
          <div className="rounded-md border border-sidebar-foreground/15 p-4">
            <div className="flex items-center gap-2 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Academic workspace
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-sidebar-foreground/55">
              Fictional clinic. Real possibilities.
            </p>
            <Button
              variant="link"
              className="mt-2 h-auto p-0 text-xs text-primary"
              onClick={() => setSettings(true)}
            >
              View connections
              <ArrowUpRight />
            </Button>
          </div>
          <div className="mt-5 flex items-center gap-3 border-t border-sidebar-foreground/15 pt-5">
            <div className="patient-avatar teal">CF</div>
            <div className="flex-1">
              <p className="text-xs font-medium">Clinic workspace</p>
              <p className="mt-1 text-[10px] text-sidebar-foreground/50">Preview session</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Logout"
              title="Logout"
              onClick={() =>
                toast.info("No staff account is signed in. Authentication is not connected yet.")
              }
            >
              <LogOut />
            </Button>
          </div>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </Button>
            <div className="hidden h-8 w-8 items-center justify-center rounded-md bg-success-soft text-success sm:flex">
              <Activity size={17} />
            </div>
            <span className="font-medium">Evergreen Chiropractic</span>
            <span className="hidden text-muted-foreground sm:inline">/</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">Clinic workspace</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="status-pill neutral hidden sm:inline-flex">Demo workspace</span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              title="Notifications"
              onClick={() => setNotifications(true)}
            >
              <Bell />
            </Button>
            <div className="hidden h-6 border-l sm:block" />
            <Button
              variant="ghost"
              onClick={() => setSettings(true)}
              className="hidden px-0 sm:flex"
            >
              <div className="patient-avatar">CF</div>
              <ChevronDown size={14} />
            </Button>
          </div>
        </header>
        <main className="page-content fade-in">
          {children}
          <footer className="app-footer">
            <span>
              © 2026 ChiroFlow AI <span className="mx-2">·</span> Your clinic, connected.
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={13} />
              Academic MVP · Fictional patient data
            </span>
          </footer>
        </main>
      </div>
      <Dialog open={settings} onOpenChange={setSettings}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Workspace settings</DialogTitle>
            <DialogDescription>Evergreen Chiropractic · Academic preview</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-3">
            {[
              "Staff authentication",
              "Patient database",
              "LangGraph AI service",
              "Google Calendar",
            ].map((label) => (
              <div key={label} className="flex items-center justify-between border-b pb-4">
                <span className="flex items-center gap-2">
                  <Plug size={16} />
                  {label}
                </span>
                <span className="status-pill neutral">Not connected</span>
              </div>
            ))}
            <p className="text-xs leading-relaxed text-muted-foreground">
              No live patient information is stored. Bookings remain unavailable until the clinic
              services are connected.
            </p>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={notifications} onOpenChange={setNotifications}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Notifications</DialogTitle>
            <DialogDescription>No new notifications</DialogDescription>
          </DialogHeader>
          <div className="py-10 text-center text-muted-foreground">
            <Bell className="mx-auto mb-4" size={28} />
            Your workspace is all caught up.
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
