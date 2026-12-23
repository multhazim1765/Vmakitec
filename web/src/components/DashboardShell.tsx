"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Briefcase,
  CalendarClock,
  CheckSquare,
  FileText,
  FolderOpen,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  SlidersHorizontal,
  Tags,
  UserCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { ServicesManager } from "./admin/ServicesManager";
import { UsersManager } from "./admin/UsersManager";
import { PortalProjects } from "./portal/PortalProjects";
import { ClientsManager } from "./portal/ClientsManager";
import { TasksManager } from "./portal/TasksManager";

interface DashboardUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

const MODULES = [
  { group: "Workspace", key: "overview", label: "Overview", icon: LayoutDashboard, roles: ["owner", "project_manager", "employee", "client"] },
  { group: "Workspace", key: "notifications", label: "Notifications", icon: Bell, roles: ["owner", "project_manager", "employee", "client"] },
  { group: "Business", key: "leads", label: "Leads", icon: Inbox, roles: ["owner", "project_manager"] },
  { group: "Business", key: "bookings", label: "Bookings", icon: CalendarClock, roles: ["owner", "project_manager"] },
  { group: "Business", key: "clients", label: "Clients", icon: Users, roles: ["owner", "project_manager"] },
  { group: "Business", key: "projects", label: "Projects", icon: Briefcase, roles: ["owner", "project_manager", "employee", "client"] },
  { group: "Business", key: "tasks", label: "Tasks", icon: CheckSquare, roles: ["owner", "project_manager", "employee"] },
  { group: "Website", key: "services", label: "Services", icon: Wrench, roles: ["owner", "project_manager"] },
  { group: "Website", key: "pricing", label: "Pricing & Packages", icon: Tags, roles: ["owner", "project_manager"] },
  { group: "Website", key: "customizations", label: "Customizations", icon: SlidersHorizontal, roles: ["owner", "project_manager"] },
  { group: "Website", key: "portfolio", label: "Portfolio", icon: FolderOpen, roles: ["owner", "project_manager"] },
  { group: "Website", key: "testimonials", label: "Testimonials", icon: MessageSquareQuote, roles: ["owner", "project_manager"] },
  { group: "Administration", key: "users", label: "Users & Permissions", icon: UserCheck, roles: ["owner"] },
  { group: "Administration", key: "documents", label: "Documents", icon: FileText, roles: ["owner", "project_manager", "client"] },
  { group: "Administration", key: "activity", label: "Activity Logs", icon: Activity, roles: ["owner", "project_manager"] },
  { group: "Administration", key: "settings", label: "Settings", icon: Settings, roles: ["owner"] },
];

export function DashboardShell({
  user,
  initialModule,
  initialRef,
}: {
  user: DashboardUser;
  initialModule?: string;
  initialRef?: string;
}) {
  const router = useRouter();
  const [active, setActive] = useState(initialModule || "overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [metrics, setMetrics] = useState<Record<string, number> | null>(null);
  const [metricsError, setMetricsError] = useState<string | null>(null);
  const [leads, setLeads] = useState<Array<Record<string, unknown>>>([]);
  const [leadTypeFilter, setLeadTypeFilter] = useState<"all" | "enquiry" | "booking">(
    initialModule === "bookings" ? "booking" : "all"
  );
  const [leadRefSearch, setLeadRefSearch] = useState(initialRef || "");
  const [leadActionError, setLeadActionError] = useState<string | null>(null);
  const [retryingJobId, setRetryingJobId] = useState<number | null>(null);
  const [testimonials, setTestimonials] = useState<Array<Record<string, unknown>>>([]);

  const visibleModules = MODULES.filter((m) => m.roles.includes(user.role));

  const fetchLeads = (type: string, ref: string) => {
    const params = new URLSearchParams();
    if (type !== "all") params.set("type", type);
    if (ref.trim()) params.set("ref", ref.trim());
    const qs = params.toString();
    fetch(`/api/dashboard/leads${qs ? `?${qs}` : ""}`)
      .then((r) => r.json())
      .then((d) => setLeads(d.leads || []))
      .catch(() => setLeads([]));
  };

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
    if (active === "leads" || active === "bookings") {
      fetchLeads(active === "bookings" ? "booking" : leadTypeFilter, leadRefSearch);
    }
    if (active === "testimonials") {
      fetch("/api/dashboard/testimonials")
        .then((r) => r.json())
        .then((d) => setTestimonials(d.testimonials || []))
        .catch(() => setTestimonials([]));
    }
  }, [active, leadTypeFilter, leadRefSearch]);

  const handleLeadUpdate = async (id: number, patch: { status?: string; bookingStatus?: string }) => {
    setLeadActionError(null);
    try {
      const res = await fetch("/api/dashboard/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLeadActionError(data.error || "Unable to update record.");
        return;
      }
      fetchLeads(leadTypeFilter, leadRefSearch);
    } catch {
      setLeadActionError("Network error while updating record.");
    }
  };

  const handleRetryMailJob = async (jobId: number) => {
    setLeadActionError(null);
    setRetryingJobId(jobId);
    try {
      const res = await fetch("/api/dashboard/mail-jobs/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLeadActionError(data.error || "Unable to retry mail job.");
        return;
      }
      fetchLeads(leadTypeFilter, leadRefSearch);
    } catch {
      setLeadActionError("Network error while retrying mail job.");
    } finally {
      setRetryingJobId(null);
    }
  };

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

          {(active === "leads" || active === "bookings") && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border border-divider bg-white p-4">
                <div className="flex items-center gap-2">
                  {(["all", "enquiry", "booking"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setLeadTypeFilter(t)}
                      className={`rounded-[4px] border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors ${
                        leadTypeFilter === t
                          ? "border-carbon bg-carbon text-lime"
                          : "border-divider bg-paper text-secondary hover:text-ink"
                      }`}
                    >
                      {t === "all" ? "All" : t === "enquiry" ? "Enquiries" : "Bookings"}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  value={leadRefSearch}
                  onChange={(e) => setLeadRefSearch(e.target.value)}
                  placeholder="Search reference (e.g. VMK-BKG-...)"
                  className="w-full rounded-[4px] border border-divider bg-paper px-3 py-1.5 font-mono text-xs text-ink placeholder:text-secondary/60 focus:border-forest focus:outline-none sm:w-64"
                />
              </div>

              {leadActionError && (
                <div role="alert" className="border border-forest bg-paper-secondary p-3 text-xs text-forest">
                  {leadActionError}
                </div>
              )}

              <div className="space-y-3">
                {leads.length === 0 ? (
                  <div className="border border-divider bg-white px-4 py-10 text-center text-sm text-secondary">
                    No matching enquiries or bookings recorded yet.
                  </div>
                ) : (
                  leads.map((lead) => {
                    const id = Number(lead.id);
                    const ref = String(lead.public_ref || `LEAD-${id}`);
                    const isBooking = lead.request_type === "booking";
                    const mailJobs = Array.isArray(lead.mailJobs)
                      ? (lead.mailJobs as Array<Record<string, unknown>>)
                      : [];
                    const selection = (lead.selection || null) as Record<string, unknown> | null;
                    const email = String(lead.email || "");
                    const service = String(lead.service || "");
                    const subject = encodeURIComponent(`Re: ${service} [${ref}]`);
                    const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${subject}`;

                    return (
                      <article key={String(id)} className="border border-divider bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-divider pb-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-paper-secondary px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-forest">
                                {ref}
                              </span>
                              <span
                                className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] ${
                                  isBooking
                                    ? "bg-carbon text-lime"
                                    : "border border-divider text-secondary"
                                }`}
                              >
                                {isBooking ? "Booking Request" : "Enquiry"}
                              </span>
                            </div>
                            <h2 className="mt-2 text-base font-semibold text-ink">
                              {String(lead.name)} — {service}
                            </h2>
                            <p className="mt-0.5 text-xs text-secondary">
                              {email} · {String(lead.phone)}
                              {lead.company_name ? ` · ${String(lead.company_name)}` : ""}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={gmailHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-[4px] border border-carbon bg-lime px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-carbon hover:bg-carbon hover:text-lime"
                            >
                              Reply in Gmail ↗
                            </a>
                            <a
                              href={`mailto:${encodeURIComponent(email)}?subject=${subject}`}
                              className="rounded-[4px] border border-divider px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.05em] text-ink hover:border-ink"
                            >
                              Mailto
                            </a>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                          <div className="lg:col-span-2">
                            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">
                              Brief / Notes
                            </p>
                            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                              {String(lead.description || "")}
                            </p>

                            {isBooking && selection && (
                              <div className="mt-3 rounded border border-divider bg-paper p-3 text-xs">
                                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-forest">
                                  Package Breakdown
                                </p>
                                <p className="mt-1 font-medium text-ink">
                                  {String(selection.serviceTitle || service)} · {String(selection.tierLabel || "")}
                                  {selection.isCustom
                                    ? " — Quote after review"
                                    : selection.estimatedTotal
                                      ? ` — From ₹${Number(selection.estimatedTotal).toLocaleString("en-IN")} ${String(selection.billingPeriod || "")}`
                                      : ""}
                                </p>
                                {lead.preferred_consultation_at ? (
                                  <p className="mt-1 text-secondary">
                                    Preferred call (IST): {String(lead.preferred_consultation_at)}
                                  </p>
                                ) : null}
                                {lead.deadline_note ? (
                                  <p className="mt-0.5 text-secondary">
                                    Timing: {String(lead.deadline_note)}
                                  </p>
                                ) : null}
                              </div>
                            )}
                          </div>

                          <div className="space-y-3">
                            <div>
                              <label className="block font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">
                                Lead Status
                              </label>
                              <select
                                value={String(lead.status || "new")}
                                onChange={(e) => handleLeadUpdate(id, { status: e.target.value })}
                                className="mt-1 w-full rounded-[4px] border border-divider bg-paper px-2.5 py-1.5 text-xs text-ink"
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="qualified">Qualified</option>
                                <option value="proposal">Proposal</option>
                                <option value="won">Won</option>
                                <option value="lost">Lost</option>
                              </select>
                            </div>

                            {isBooking && (
                              <div>
                                <label className="block font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">
                                  Booking Status
                                </label>
                                <select
                                  value={String(lead.booking_status || "pending_review")}
                                  onChange={(e) => handleLeadUpdate(id, { bookingStatus: e.target.value })}
                                  className="mt-1 w-full rounded-[4px] border border-divider bg-paper px-2.5 py-1.5 text-xs text-ink"
                                >
                                  <option value="pending_review">Pending review</option>
                                  <option value="contacted">Contacted</option>
                                  <option value="confirmed">Confirmed</option>
                                  <option value="declined">Declined</option>
                                </select>
                              </div>
                            )}

                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">
                                Mail Delivery Status
                              </p>
                              {mailJobs.length === 0 ? (
                                <p className="mt-1 text-xs text-secondary">No mail jobs recorded</p>
                              ) : (
                                <ul className="mt-1 space-y-1.5">
                                  {mailJobs.map((job) => {
                                    const jid = Number(job.id);
                                    const st = String(job.status || "pending");
                                    const label =
                                      job.message_type === "staff_alert" ? "Team alert" : "Customer receipt";
                                    return (
                                      <li
                                        key={String(jid)}
                                        className="flex items-center justify-between gap-2 rounded border border-divider bg-paper px-2.5 py-1.5 text-[11px]"
                                      >
                                        <span className="text-ink">
                                          {label}: <strong className="font-mono uppercase">{st}</strong>
                                        </span>
                                        {st === "failed" && (
                                          <button
                                            type="button"
                                            disabled={retryingJobId === jid}
                                            onClick={() => handleRetryMailJob(jid)}
                                            className="rounded border border-forest px-2 py-0.5 font-mono text-[10px] uppercase text-forest hover:bg-forest hover:text-white disabled:opacity-50"
                                          >
                                            {retryingJobId === jid ? "..." : "Retry"}
                                          </button>
                                        )}
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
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

          {(active === "services" || active === "pricing" || active === "customizations") && (
            <ServicesManager initialTab={active} />
          )}

          {active === "clients" && <ClientsManager />}

          {active === "projects" && <PortalProjects role={user.role} />}

          {active === "tasks" && <TasksManager role={user.role} />}

          {active === "users" && <UsersManager />}

          {active !== "overview" &&
            active !== "leads" &&
            active !== "bookings" &&
            active !== "clients" &&
            active !== "projects" &&
            active !== "tasks" &&
            active !== "services" &&
            active !== "pricing" &&
            active !== "customizations" &&
            active !== "users" &&
            active !== "testimonials" && (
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
