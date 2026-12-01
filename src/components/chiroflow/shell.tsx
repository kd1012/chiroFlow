import { Link, useLocation } from "@tanstack/react-router";
import { useState, useEffect, type ReactNode } from "react";
import {
  Activity,
  CalendarDays, Users, BarChart3,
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
  const [activeTab, setActiveTab] = useState("");
  useEffect(()=>{const sync=()=>setActiveTab(window.location.hash.slice(1));sync();window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync);},[path]);
  const [settings, setSettings] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [busy, setBusy] = useState(false);
  const [signup, setSignup] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) as string | undefined;
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.has("access_token") || hash.has("error")) {
      setAuthNotice(hash.has("error") ? "Confirmation link could not be verified. Request a fresh link or sign in if already confirmed." : "Email confirmed. Please sign in.");
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    const saved = sessionStorage.getItem("chiroflow_token");
    if (!saved || !url || !key) { setReady(true); return; }
    fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${saved}` } })
      .then(r => { if (r.ok) setToken(saved); else sessionStorage.removeItem("chiroflow_token"); })
      .catch(() => setAuthError("Unable to verify session."))
      .finally(() => setReady(true));
  }, [url, key]);
  async function signIn() {
    if (!url || !key) { setAuthError("Supabase authentication is not configured."); return; }
    setBusy(true); setAuthError(""); setAuthNotice("");
    try {
      if (signup) {
        const redirect = encodeURIComponent(window.location.origin + "/");
        const r = await fetch(`${url}/auth/v1/signup?redirect_to=${redirect}`, { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), password }) });
        const data = await r.json();
        if (!r.ok) throw new Error(typeof data.msg === "string" ? data.msg : "Unable to create account. Check your details or try again later.");
        if (data.access_token) { sessionStorage.setItem("chiroflow_token", data.access_token); setToken(data.access_token); }
        else { setSignup(false); setAuthNotice("Check your email for a confirmation link, then return here and sign in. If you already have an account, sign in instead."); }
        setPassword(""); return;
      }
      const r = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await r.json();
      if (!r.ok || !data.access_token) throw new Error("Sign-in failed. Check your credentials.");
      sessionStorage.setItem("chiroflow_token", data.access_token); setToken(data.access_token); setPassword("");
    } catch (e) { setAuthError(e instanceof Error ? e.message : "Authentication failed"); }
    finally { setBusy(false); }
  }
  if (!ready) return <main className="p-8">Verifying session…</main>;
  if (!token) return <main className="grid min-h-screen place-items-center bg-background p-6">
    <form className="panel w-full max-w-md space-y-5 p-8" onSubmit={e => { e.preventDefault(); void signIn(); }}>
      <BrandMark/><h1 className="page-title">ChiroFlow AI</h1>
      <p>{signup ? "Create your own private demo clinic workspace." : "Sign in to your clinic workspace."}</p>
      <label className="block text-sm">Email<input className="mt-2 w-full rounded border p-3" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
      <label className="block text-sm">Password<input className="mt-2 w-full rounded border p-3" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 8 : undefined} required value={password} onChange={e=>setPassword(e.target.value)}/></label>
      {authError && <p role="alert" className="text-destructive">{authError}</p>}
      {authNotice && <p role="status" className="text-sm">{authNotice}</p>}
      <Button className="w-full" disabled={busy || !url || !key}>{busy ? "Please wait…" : signup ? "Create account" : "Sign in"}</Button>
      <Button type="button" variant="outline" className="w-full" disabled={busy} onClick={()=>{setSignup(v=>!v);setAuthError("");setAuthNotice("");setPassword("");}}>{signup ? "Already registered? Sign in" : "New here? Create an account"}</Button>
      <p className="text-xs text-muted-foreground">Academic demo only. Use fictional patient information. Each account has a separate workspace.</p>
      {(!url || !key) && <p>Authentication configuration is missing.</p>}
    </form></main>;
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
              className={`nav-link ${path === "/" && !["calendar","patients","analytics"].includes(activeTab) ? "active" : ""}`}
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
            {([{tab:"calendar",label:"Calendar",Icon:CalendarDays},{tab:"patients",label:"Patients",Icon:Users},{tab:"analytics",label:"Analytics",Icon:BarChart3}]).map(({tab,label,Icon})=><a key={tab} href={`/#${tab}`} className={`nav-link ${path==="/"&&activeTab===tab?"active":""}`} onClick={()=>setMobile(false)}><Icon size={18}/>{label}</a>)}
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
              <p className="mt-1 text-[10px] text-sidebar-foreground/50">Authenticated staff</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Logout"
              title="Logout"
              onClick={() => { void fetch(`${url}/auth/v1/logout`, { method: "POST", headers: { apikey: key ?? "", Authorization: `Bearer ${token}` } }).catch(() => {}); sessionStorage.removeItem("chiroflow_token"); setToken(null); window.location.reload(); }}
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
            <span className="status-pill neutral hidden sm:inline-flex">Academic workspace</span>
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
            <DialogDescription>Evergreen Chiropractic · Academic workspace</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-3">
            {[
              "Staff authentication",
              "Patient database",
              "OpenAI agent workflow",
              "Supabase appointment calendar / OpenStreetMap",
            ].map((label) => (
              <div key={label} className="flex items-center justify-between border-b pb-4">
                <span className="flex items-center gap-2">
                  <Plug size={16} />
                  {label}
                </span>
                <span className="status-pill neutral">{label === "Staff authentication" ? "Signed in" : "See service status"}</span>
              </div>
            ))}
            <p className="text-xs leading-relaxed text-muted-foreground">
              Use fictional patients only. The receptionist reports verified booking outcomes.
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
