"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, ExternalLink } from "lucide-react";

interface ProjectRow {
  id: number;
  project_ref?: string;
  name: string;
  client_name?: string;
  service_category?: string;
  status: string;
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

export function PortalProjects({ role }: { role: string }) {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [previews, setPreviews] = useState<PreviewRow[]>([]);
  const [revisions, setRevisions] = useState<RevisionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const [revProjectId, setRevProjectId] = useState("");
  const [revTitle, setRevTitle] = useState("");
  const [revDesc, setRevDesc] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const [pRes, pvRes, rRes] = await Promise.all([
        fetch("/api/portal/projects"),
        fetch("/api/portal/previews"),
        fetch("/api/portal/revisions"),
      ]);
      const pData = await pRes.json();
      const pvData = await pvRes.json();
      const rData = await rRes.json();
      setProjects(pData.projects || []);
      setPreviews(pvData.previews || []);
      setRevisions(rData.revisions || []);
      if (pData.projects?.length && !revProjectId) {
        setRevProjectId(String(pData.projects[0].id));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 15000); // Vercel-compatible 15s polling while active
    return () => clearInterval(timer);
  }, []);

  const submitRevision = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/revisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: Number(revProjectId),
        title: revTitle,
        description: revDesc,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Revision request submitted (${data.revisionRef}).`);
      setRevTitle("");
      setRevDesc("");
      load();
    }
  };

  const approvePreview = async (id: number) => {
    await fetch("/api/portal/previews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approvalStatus: "approved", isClientVisible: true }),
    });
    setNotice("Preview approved and published to client portal.");
    load();
  };

  if (loading) {
    return <div className="border border-divider bg-white p-8 text-sm text-secondary">Loading projects...</div>;
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div role="status" className="flex items-center gap-2 border border-forest bg-paper-secondary p-3 text-xs text-forest">
          <Check className="h-4 w-4" /> {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {projects.length === 0 ? (
          <div className="col-span-full border border-divider bg-white p-8 text-center text-sm text-secondary">
            No projects assigned yet.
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
              {p.client_summary && <p className="mt-3 text-xs leading-relaxed text-secondary">{p.client_summary}</p>}
            </div>
          ))
        )}
      </div>

      {/* Live Previews */}
      <div className="border border-divider bg-white p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
          Live Previews &amp; Deliverables
        </p>
        {previews.length === 0 ? (
          <p className="mt-3 text-xs text-secondary">No previews published yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-divider">
            {previews.map((pv) => (
              <li key={pv.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium text-ink">
                    {pv.title} <span className="font-mono text-xs text-secondary">({pv.version})</span>
                  </p>
                  <p className="text-xs text-secondary">{pv.project_name} · {pv.approval_status}</p>
                </div>
                <div className="flex items-center gap-2">
                  <a href={pv.preview_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded border border-divider px-2.5 py-1 font-mono text-[10px] uppercase hover:border-ink">
                    Open <ExternalLink className="h-3 w-3" />
                  </a>
                  {(role === "owner" || role === "project_manager") && !pv.is_client_visible && (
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
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
          Feedback &amp; Revision Requests
        </p>
        {(role === "client" || role === "owner" || role === "project_manager") && projects.length > 0 && (
          <form onSubmit={submitRevision} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select value={revProjectId} onChange={(e) => setRevProjectId(e.target.value)} className="rounded border border-divider bg-paper px-3 py-2 text-xs">
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input required value={revTitle} onChange={(e) => setRevTitle(e.target.value)} placeholder="Revision title" className="rounded border border-divider bg-paper px-3 py-2 text-xs" />
            <button type="submit" className="rounded bg-carbon px-3 py-2 font-mono text-[10px] uppercase text-lime">
              Submit Revision
            </button>
            <textarea required rows={2} value={revDesc} onChange={(e) => setRevDesc(e.target.value)} placeholder="Describe requested changes..." className="sm:col-span-3 rounded border border-divider bg-paper px-3 py-2 text-xs" />
          </form>
        )}
        <ul className="mt-4 divide-y divide-divider">
          {revisions.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <div>
                <span className="font-mono text-[10px] text-forest">{r.revision_ref}</span>{" "}
                <strong className="text-ink">{r.title}</strong>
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
