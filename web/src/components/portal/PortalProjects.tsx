"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, ExternalLink, Loader2, Plus, RefreshCw } from "lucide-react";

interface ProjectRow {
  id: number;
  project_ref?: string;
  name: string;
  client_name?: string;
  service_category?: string;
  status: string;
  priority?: string;
  progress_percent: number;
  due_date?: string | null;
  client_summary?: string | null;
}

interface PreviewRow {
  id: number;
  project_id: number;
  project_name: string;
  title: string;
  version: string;
  preview_url: string;
  approval_status: string;
  is_client_visible: number | boolean;
}

interface RevisionRow {
  id: number;
  revision_ref: string;
  project_id: number;
  project_name: string;
  title: string;
  description: string;
  status: string;
}

interface ClientOpt {
  id: number;
  company_name: string;
}

interface ManagerOpt {
  id: string;
  name: string;
}

export function PortalProjects({ role }: { role: string }) {
  const canManage = role === "owner" || role === "project_manager";
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [previews, setPreviews] = useState<PreviewRow[]>([]);
  const [revisions, setRevisions] = useState<RevisionRow[]>([]);
  const [clients, setClients] = useState<ClientOpt[]>([]);
  const [managers, setManagers] = useState<ManagerOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  // Create project form
  const [pName, setPName] = useState("");
  const [pClientId, setPClientId] = useState("");
  const [pManagerId, setPManagerId] = useState("");
  const [pCategory, setPCategory] = useState("Website design & development");
  const [pDue, setPDue] = useState("");
  const [pSummary, setPSummary] = useState("");

  // Revision form
  const [revProjectId, setRevProjectId] = useState("");
  const [revTitle, setRevTitle] = useState("");
  const [revDesc, setRevDesc] = useState("");

  // Preview form
  const [pvProjectId, setPvProjectId] = useState("");
  const [pvTitle, setPvTitle] = useState("");
  const [pvVersion, setPvVersion] = useState("v1.0");
  const [pvUrl, setPvUrl] = useState("");

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const reqs: Array<Promise<Response>> = [
        fetch("/api/portal/projects"),
        fetch("/api/portal/previews"),
        fetch("/api/portal/revisions"),
      ];
      if (canManage) {
        reqs.push(fetch("/api/portal/clients"), fetch("/api/portal/team"));
      }
      const res = await Promise.all(reqs);
      if (res.some(r => !r.ok)) throw new Error("Project data unavailable");
      const pData = await res[0].json();
      const pvData = await res[1].json();
      const rData = await res[2].json();
      const pList = pData.projects || [];
      setProjects(pList);
      setPreviews(pvData.previews || []);
      setRevisions(rData.revisions || []);
      if (pList.length) {
        setRevProjectId(prev => prev || String(pList[0].id));
        setPvProjectId(prev => prev || String(pList[0].id));
      }
      if (canManage && res[3] && res[4]) {
        const cData = await res[3].json();
        const tData = await res[4].json();
        const activeClients = (cData.clients || []).filter((c: {status: string}) => c.status === "active");
        setClients(activeClients);
        setManagers(tData.managers || []);
        setPClientId(prev => prev || String(activeClients[0]?.id ?? ""));
        setPManagerId(prev => prev || String(tData.managers?.[0]?.id ?? ""));
      }
    } catch {
      setError("Could not refresh project data. Please retry.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), 10000);
    return () => clearInterval(timer);
  }, []);

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    const res = await fetch("/api/portal/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: pName,
        clientId: Number(pClientId),
        managerId: pManagerId || undefined,
        serviceCategory: pCategory,
        dueDate: pDue || undefined,
        clientSummary: pSummary || undefined,
      }),
    }).catch(() => null);
    if (!res) return setError("Connection interrupted. Refresh to confirm before retrying.");
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      setError(data.error || "Unable to create project.");
      return;
    }
    setNotice(`Project created (${data.projectRef}).`);
    setPName("");
    setPDue("");
    setPSummary("");
    setShowCreate(false);
    load(true);
  };

  const updateProjectStatus = async (id: number, status: string) => {
    setNotice(null);
    setError(null);
    const res = await fetch("/api/portal/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    }).catch(() => null);
    if (!res?.ok) return setError("Unable to change project status.");
    load(true);
  };

  const submitPreview = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    const res = await fetch("/api/portal/previews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: Number(pvProjectId),
        title: pvTitle,
        version: pvVersion,
        previewUrl: pvUrl,
      }),
    }).catch(() => null);
    if (!res) return setError("Connection interrupted. Refresh to confirm before retrying.");
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      setError(data.error || "Unable to submit preview.");
      return;
    }
    setPvTitle("");
    setPvUrl("");
    setNotice("Preview link submitted.");
    load(true);
  };

  const submitRevision = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    const res = await fetch("/api/portal/revisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: Number(revProjectId), title: revTitle, description: revDesc }),
    }).catch(() => null);
    if (!res) return setError("Connection interrupted. Refresh to confirm before retrying.");
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) return setError(data.error || "Unable to submit revision.");
    if (res.ok) {
      setNotice(`Revision request submitted (${data.revisionRef}).`);
      setRevTitle("");
      setRevDesc("");
      load(true);
    }
  };

  const approvePreview = async (id: number) => {
    setNotice(null);
    setError(null);
    const res = await fetch("/api/portal/previews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approvalStatus: "approved", isClientVisible: true }),
    }).catch(() => null);
    if (!res?.ok) return setError("Unable to publish this preview.");
    setNotice("Preview approved and published to client portal.");
    load(true);
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 border border-divider bg-white p-8 text-sm text-secondary">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading projects...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-divider bg-white p-4">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase text-secondary">
          <span>Total: <strong className="text-ink">{projects.length}</strong></span>
          <span>Active: <strong className="text-forest">{projects.filter((p) => p.status === "in_progress").length}</strong></span>
          <span>Completed: <strong className="text-ink">{projects.filter((p) => p.status === "completed").length}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => load(true)} title="Refresh" className="rounded-[4px] border border-divider p-2 text-secondary hover:text-ink">
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          {canManage && (
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-lime px-3.5 py-2 font-mono text-[11px] font-semibold uppercase text-carbon hover:bg-carbon hover:text-lime"
            >
              <Plus className="h-3.5 w-3.5" /> Create Project
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div role="status" className="flex items-center gap-2 border border-forest bg-paper-secondary p-3 text-xs text-forest">
          <Check className="h-4 w-4" /> {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="border border-orange-accessible bg-white p-3 text-xs text-orange-accessible">
          {error}
        </div>
      )}

      {showCreate && canManage && (
        <form onSubmit={handleCreateProject} className="grid grid-cols-1 gap-3 border border-divider bg-white p-5 sm:grid-cols-2">
          <h3 className="sm:col-span-2 font-medium text-ink">Create New Project</h3>
          <input required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Project name *" className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <select required value={pClientId} onChange={(e) => setPClientId(e.target.value)} className="rounded border border-divider bg-paper px-3 py-2 text-sm">
            {clients.length === 0 ? <option value="">Add a client first in Clients tab</option> : clients.map((c) => <option key={c.id} value={c.id}>{c.company_name}</option>)}
          </select>
          <select value={pManagerId} onChange={(e) => setPManagerId(e.target.value)} className="rounded border border-divider bg-paper px-3 py-2 text-sm">
            {managers.map((m) => <option key={m.id} value={m.id}>Manager: {m.name}</option>)}
          </select>
          <input value={pCategory} onChange={(e) => setPCategory(e.target.value)} placeholder="Service category" className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <input type="date" value={pDue} onChange={(e) => setPDue(e.target.value)} className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <input value={pSummary} onChange={(e) => setPSummary(e.target.value)} placeholder="Client-facing summary (optional)" className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="rounded border border-divider px-4 py-2 text-xs">Cancel</button>
            <button type="submit" disabled={!pClientId} className="rounded bg-carbon px-4 py-2 font-mono text-xs font-semibold uppercase text-lime disabled:opacity-50">Save Project</button>
          </div>
        </form>
      )}

      {/* Projects Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {projects.length === 0 ? (
          <div className="col-span-full border border-divider bg-white p-10 text-center text-sm text-secondary">
            {role === "owner"
              ? "No projects yet. Create your first project."
              : role === "project_manager"
                ? "Create a project or view your assignments."
                : role === "employee"
                  ? "No assigned projects yet."
                  : "Your project will appear here once assigned."}
          </div>
        ) : (
          projects.map((p) => (
            <div key={p.id} className="border border-divider bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] uppercase text-forest">
                    {p.project_ref || `PRJ-${p.id}`} · {p.status.replace("_", " ")}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-ink">{p.name}</h3>
                  {p.client_name && <p className="text-xs text-secondary">{p.client_name}</p>}
                </div>
                <span className="font-mono text-sm font-semibold text-ink">{p.progress_percent}%</span>
              </div>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-paper-secondary">
                <div className="h-full rounded-full bg-lime transition-all duration-500" style={{ width: `${Math.min(100, Math.max(0, p.progress_percent))}%` }} />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[11px] text-secondary">{p.due_date ? `Due ${p.due_date.slice(0, 10)}` : "No deadline"}</span>
                {canManage && (
                  <select value={p.status} onChange={(e) => updateProjectStatus(p.id, e.target.value)} className="rounded border border-divider bg-paper px-2 py-1 text-[11px]">
                    <option value="planning">Planning</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">In Review</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                  </select>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Live Previews */}
      <div className="border border-divider bg-white p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">Live Previews &amp; Deliverables</p>
        {role !== "client" && projects.length > 0 && (
          <form onSubmit={submitPreview} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
            <select value={pvProjectId} onChange={(e) => setPvProjectId(e.target.value)} className="rounded border border-divider bg-paper px-3 py-2 text-xs">
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <input required value={pvTitle} onChange={(e) => setPvTitle(e.target.value)} placeholder="Preview title" className="rounded border border-divider bg-paper px-3 py-2 text-xs" />
            <input required type="url" value={pvUrl} onChange={(e) => setPvUrl(e.target.value)} placeholder="https://staging-url..." className="rounded border border-divider bg-paper px-3 py-2 text-xs" />
            <div className="flex gap-2">
              <input value={pvVersion} onChange={(e) => setPvVersion(e.target.value)} placeholder="v1.0" className="w-16 rounded border border-divider bg-paper px-2 py-2 text-xs" />
              <button type="submit" className="flex-1 rounded bg-carbon px-3 py-2 font-mono text-[10px] uppercase text-lime">Add</button>
            </div>
          </form>
        )}
        {previews.length === 0 ? (
          <p className="mt-3 text-xs text-secondary">No previews published yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-divider">
            {previews.map((pv) => (
              <li key={pv.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium text-ink">{pv.title} <span className="font-mono text-xs text-secondary">({pv.version})</span></p>
                  <p className="text-xs text-secondary">{pv.project_name} · {pv.approval_status}{pv.is_client_visible ? " · Visible to client" : " · Internal"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <a href={pv.preview_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded border border-divider px-2.5 py-1 font-mono text-[10px] uppercase hover:border-ink">
                    Open <ExternalLink className="h-3 w-3" />
                  </a>
                  {canManage && !pv.is_client_visible && (
                    <button type="button" onClick={() => approvePreview(pv.id)} className="rounded bg-lime px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-carbon">
                      Publish to Client
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Revisions */}
      <div className="border border-divider bg-white p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">Feedback &amp; Revision Requests</p>
        {(role === "client" || canManage) && projects.length > 0 && (
          <form onSubmit={submitRevision} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select value={revProjectId} onChange={(e) => setRevProjectId(e.target.value)} className="rounded border border-divider bg-paper px-3 py-2 text-xs">
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <input required value={revTitle} onChange={(e) => setRevTitle(e.target.value)} placeholder="Revision title" className="rounded border border-divider bg-paper px-3 py-2 text-xs" />
            <button type="submit" className="rounded bg-carbon px-3 py-2 font-mono text-[10px] uppercase text-lime">Submit Revision</button>
            <textarea required rows={2} value={revDesc} onChange={(e) => setRevDesc(e.target.value)} placeholder="Describe requested changes..." className="sm:col-span-3 rounded border border-divider bg-paper px-3 py-2 text-xs" />
          </form>
        )}
        <ul className="mt-4 divide-y divide-divider">
          {revisions.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <div>
                <span className="font-mono text-[10px] text-forest">{r.revision_ref}</span> <strong className="text-ink">{r.title}</strong>
                <p className="text-xs text-secondary">{r.description}</p>
              </div>
              <span className="rounded border border-divider px-2 py-0.5 font-mono text-[10px] uppercase">{r.status.replace("_", " ")}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
