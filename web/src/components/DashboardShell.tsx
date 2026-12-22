"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Briefcase,
  CheckSquare,
  FileText,
  FolderOpen,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  UserCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface DashboardUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

const MODULES = [
  { key: "overview", label: "Overview", icon: LayoutDashboard, roles: ["owner", "project_manager", "employee", "client"] },
  { key: "leads", label: "Leads", icon: Inbox, roles: ["owner", "project_manager"] },
  { key: "clients", label: "Clients", icon: Users, roles: ["owner", "project_manager"] },
  { key: "projects", label: "Projects", icon: Briefcase, roles: ["owner", "project_manager", "employee", "client"] },
  { key: "employees", label: "Employees", icon: UserCheck, roles: ["owner", "project_manager"] },
  { key: "tasks", label: "Tasks", icon: CheckSquare, roles: ["owner", "project_manager", "employee"] },
  { key: "daily-updates", label: "Daily Updates", icon: FileText, roles: ["owner", "project_manager", "employee", "client"] },
  { key: "services", label: "Services", icon: Wrench, roles: ["owner", "project_manager"] },
  { key: "portfolio", label: "Portfolio", icon: FolderOpen, roles: ["owner", "project_manager"] },
  { key: "testimonials", label: "Testimonials", icon: MessageSquareQuote, roles: ["owner", "project_manager"] },
  { key: "documents", label: "Documents", icon: FileText, roles: ["owner", "project_manager", "client"] },
  { key: "notifications", label: "Notifications", icon: Bell, roles: ["owner", "project_manager", "employee", "client"] },
  { key: "activity", label: "Activity Logs", icon: Activity, roles: ["owner", "project_manager"] },
  { key: "settings", label: "Settings", icon: Settings, roles: ["owner"] },
];

export function DashboardShell({ user }: { user: DashboardUser }) {
  const router = useRouter();
  const [active, setActive] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [metrics, setMetrics] = useState<Record<string, number> | null>(null);
  const [metricsError, setMetricsError] = useState<string | null>(null);
  const [leads, setLeads] = useState<Array<Record<string, unknown>>>([]);
  const [testimonials, setTestimonials] = useState<Array<Record<string, unknown>>>([]);

  const visibleModules = MODULES.filter((m) => m.roles.includes(user.role));

  useEffect(() => {
    fetch("/api/dashboard/overview")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to load metrics");
        setMetrics(data.metrics || {});
      })
      .catch((err) => setMetricsError(err instanceof Error ? err.message : "Database unavailable"));
  }, []);

  useEffect(() => {
    if (active === "leads") {
      fetch("/api/dashboard/leads")
        .then((r) => r.json())
        .then((d) => setLeads(d.leads || []))
        .catch(() => setLeads([]));
    }
    if (active === "testimonials") {
      fetch("/api/dashboard/testimonials")
        .then((r) => r.json())
        .then((d) => setTestimonials(d.testimonials || []))
        .catch(() => setTestimonials([]));
    }
  }, [active]);

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      {/* Carbon Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-divider-dark bg-carbon text-inverse transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/images/vmakitec-logo.jpg"
              alt="VMAKITEC"
              width={24}
              height={24}
              className="h-6 w-6 rounded-full border border-white/20 object-cover"
            />
            <span className="font-display text-sm font-semibold tracking-[-0.02em] text-white">VMAKITEC</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-white/60 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-0.5">
            {visibleModules.map((mod) => {
              const Icon = mod.icon;
              const isActive = active === mod.key;
              return (
                <li key={mod.key}>
                  <button
                    type="button"
                    onClick={() => {
                      setActive(mod.key);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 border-l-2 px-3 py-2 text-left text-[13px] transition-colors ${
                      isActive
                        ? "border-lime bg-graphite font-medium text-lime"
                        : "border-transparent text-inverse/65 hover:bg-graphite/60 hover:text-inverse"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    <span>{mod.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-[13px] font-medium text-white">{user.name}</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-lime">
            {user.role.replace("_", " ")}
          </p>
          <div className="mt-3 flex items-center justify-between text-xs">
            <Link href="/profile" className="text-white/65 hover:text-white">
              Profile
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 text-white/65 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-divider bg-white px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="text-ink lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <h1 className="text-base font-medium tracking-[-0.015em] text-ink">
              {visibleModules.find((m) => m.key === active)?.label || "Overview"}
            </h1>
          </div>
          <Link href="/" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary hover:text-ink">
            Public Website ↗
          </Link>
        </header>

        <main className="flex-1 p-5 lg:p-8">
          {metricsError && (
            <div className="mb-6 border border-orange-accessible bg-white p-4 text-sm text-orange-accessible">
              {metricsError}
            </div>
          )}

          {active === "overview" && (
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                Live Database Metrics
              </p>
              <div className="mt-4 grid grid-cols-2 gap-px border border-divider bg-divider md:grid-cols-3 lg:grid-cols-6">
                {metrics
                  ? Object.entries(metrics).map(([key, value]) => (
                      <div key={key} className="bg-white p-5">
                        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">
                          {key.replace(/([A-Z])/g, " $1")}
                        </p>
                        <p className="mt-2 text-2xl font-medium tracking-[-0.03em] text-ink">
                          {value}
                        </p>
                      </div>
                    ))
                  : !metricsError && (
                      <div className="col-span-full bg-white p-6 text-sm text-secondary">
                        Loading live metrics from MySQL...
                      </div>
                    )}
              </div>
            </div>
          )}

          {active === "leads" && (
            <div className="border border-divider bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-divider bg-[#F8F7F2] font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Service</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider">
                    {leads.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-secondary">
                          No leads recorded yet.
                        </td>
                      </tr>
                    ) : (
                      leads.map((lead) => (
                        <tr key={String(lead.id)}>
                          <td className="px-4 py-3 font-medium text-ink">{String(lead.name)}</td>
                          <td className="px-4 py-3 text-secondary">{String(lead.service)}</td>
                          <td className="px-4 py-3 text-secondary">{String(lead.email)}</td>
                          <td className="px-4 py-3">
                            <span className="border border-divider px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-ink">
                              {String(lead.status)}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {active === "testimonials" && (
            <div className="divide-y divide-divider border border-divider bg-white">
              {testimonials.length === 0 ? (
                <div className="p-8 text-center text-sm text-secondary">
                  No testimonials submitted yet.
                </div>
              ) : (
                testimonials.map((t) => (
                  <div key={String(t.id)} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-medium text-ink">{String(t.client_name)}</p>
                      <p className="mt-1 text-sm text-secondary">{String(t.feedback)}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">
                      {t.is_approved ? "Approved" : "Pending review"}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {active !== "overview" && active !== "leads" && active !== "testimonials" && (
            <div className="border border-divider bg-white p-8 text-sm text-secondary">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">
                {visibleModules.find((m) => m.key === active)?.label}
              </p>
              <p className="mt-2">
                Connected to MySQL schema tables. Connect an active local MySQL database via{" "}
                <code className="bg-[#F8F7F2] px-1.5 py-0.5 font-mono text-xs text-ink">
                  .env.local
                </code>{" "}
                and run <code className="bg-[#F8F7F2] px-1.5 py-0.5 font-mono text-xs text-ink">npm run db:migrate</code>{" "}
                to manage live records in this module.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
