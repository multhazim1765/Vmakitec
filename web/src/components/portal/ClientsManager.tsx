"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Plus, RefreshCw, Search } from "lucide-react";

interface ClientRow {
  id: number;
  company_name: string;
  contact_name: string;
  email: string;
  phone?: string | null;
  industry?: string | null;
  location?: string | null;
  status: "active" | "inactive" | "lead";
  notes?: string | null;
  project_count: number;
  lead_count: number;
}

export function ClientsManager() {
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/portal/clients");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to load clients");
      setClients(data.clients || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load clients.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/portal/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName, contactName, email, phone, industry, location }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create client.");
        return;
      }
      setNotice(`Client "${companyName}" created.`);
      setCompanyName("");
      setContactName("");
      setEmail("");
      setPhone("");
      setIndustry("");
      setLocation("");
      setShowCreate(false);
      await load(true);
    } catch {
      setError("Network error while creating client.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (c: ClientRow) => {
    const next = c.status === "active" ? "inactive" : "active";
    const res = await fetch("/api/portal/clients", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, status: next }),
    });
    if (res.ok) {
      setNotice(`${c.company_name} marked as ${next}.`);
      load(true);
    }
  };

  const filtered = clients.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.company_name.toLowerCase().includes(q) ||
      c.contact_name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center gap-2 border border-divider bg-white p-8 text-sm text-secondary">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading clients...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-divider bg-white p-4">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-secondary" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients..."
            className="w-full rounded-[4px] border border-divider bg-paper py-1.5 pl-9 pr-3 text-xs text-ink focus:border-forest focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => load(true)} title="Refresh" className="rounded-[4px] border border-divider p-2 text-secondary hover:text-ink">
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-lime px-3.5 py-2 font-mono text-[11px] font-semibold uppercase text-carbon hover:bg-carbon hover:text-lime"
          >
            <Plus className="h-3.5 w-3.5" /> Create Client
          </button>
        </div>
      </div>

      {notice && <div role="status" className="border border-forest bg-paper-secondary p-3 text-xs text-forest">{notice}</div>}
      {error && <div role="alert" className="border border-orange-accessible bg-white p-3 text-xs text-orange-accessible">{error}</div>}

      {showCreate && (
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 border border-divider bg-white p-5 sm:grid-cols-2">
          <h3 className="sm:col-span-2 font-medium text-ink">New Client Organization</h3>
          <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company name *" className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <input required value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Contact person *" className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address *" className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Industry" className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (e.g. Chennai)" className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="rounded border border-divider px-4 py-2 text-xs">Cancel</button>
            <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded bg-carbon px-4 py-2 font-mono text-xs font-semibold uppercase text-lime disabled:opacity-60">
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {submitting ? "Saving..." : "Save Client"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border border-divider bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-divider bg-paper font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
            <tr>
              <th className="px-4 py-3 font-medium">Company / Contact</th>
              <th className="px-4 py-3 font-medium">Email / Phone</th>
              <th className="px-4 py-3 font-medium">Projects</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-divider">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-secondary">
                  No clients yet. Click <strong>+ Create Client</strong> to add your first client.
                </td>
              </tr>
            ) : (
              filtered.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{c.company_name}</p>
                    <p className="text-xs text-secondary">{c.contact_name}{c.location ? ` · ${c.location}` : ""}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs text-ink">{c.email}</p>
                    {c.phone && <p className="text-xs text-secondary">{c.phone}</p>}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ink">{c.project_count}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${c.status === "active" ? "bg-carbon text-lime" : "border border-divider text-secondary"}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => toggleStatus(c)} className="rounded border border-divider px-2.5 py-1 font-mono text-[10px] uppercase text-ink hover:border-ink">
                      {c.status === "active" ? "Archive" : "Restore"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
