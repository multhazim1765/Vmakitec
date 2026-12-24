"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Mail, Plus, RefreshCw, XCircle } from "lucide-react";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: number | boolean;
  emailVerified: number | boolean;
  createdAt: string;
}

interface InvitationRow {
  id: number;
  name: string;
  email: string;
  role: string;
  company_name?: string | null;
  lifecycle: "pending" | "accepted" | "expired" | "revoked";
  mail_status?: string | null;
  expires_at: string;
}

async function safeReadJson(res: Response): Promise<Record<string, unknown> | null> {
  try {
    const data = await res.json();
    return data && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function UsersManager() {
  const [tab, setTab] = useState<"users" | "invitations">("users");
  const [users, setUsers] = useState<UserRow[]>([]);
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);

  // Invite form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"project_manager" | "employee" | "client">("employee");
  const [clientId, setClientId] = useState("");
  const [clients, setClients] = useState<{id:number; company_name:string; email:string; status:string}[]>([]);
  useEffect(() => {
    if (!showInvite || role !== "client") return;
    fetch("/api/portal/clients").then(async r => {
      if (!r.ok) throw new Error();
      const data = await r.json();
      setClients(data.clients);
    }).catch(() => setError("Could not load existing clients. Refresh before inviting."));
  }, [role, showInvite]);
  const [companyName, setCompanyName] = useState("");
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    setInviteError(null);
    try {
      const [uRes, iRes] = await Promise.allSettled([
        fetch("/api/admin/users"),
        fetch("/api/portal/invitations"),
      ]);

      if (uRes.status === "fulfilled") {
        const uData = await safeReadJson(uRes.value);
        if (uRes.value.ok && Array.isArray(uData?.users)) {
          setUsers(uData.users as UserRow[]);
        } else {
          setError(typeof uData?.error === "string" ? uData.error : "Unable to load users.");
        }
      } else {
        setError("Network error while loading users.");
      }

      if (iRes.status === "fulfilled") {
        const iData = await safeReadJson(iRes.value);
        if (iRes.value.ok && Array.isArray(iData?.invitations)) {
          setInvitations(iData.invitations as InvitationRow[]);
        } else {
          setInviteError(
            typeof iData?.error === "string"
              ? iData.error
              : "Unable to load invitations. Ensure migration 004 is applied."
          );
        }
      } else {
        setInviteError("Network error while loading invitations.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateUser = async (id: string, patch: { role?: string; isActive?: boolean }) => {
    setError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await safeReadJson(res);
      if (!res.ok) {
        setError(typeof data?.error === "string" ? data.error : "Unable to update user.");
        return;
      }
      load();
    } catch {
      setError("Network error while updating user.");
    }
  };

  const handleInvite = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setInviteError(null);
    setNotice(null);

    if (name.trim().length < 2) {
      setError("Please enter a valid full name.");
      return;
    }
    if (!email.trim().includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/portal/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          role,
          clientId: role === "client" && clientId ? Number(clientId) : undefined,
          companyName: companyName.trim() || undefined,
          welcomeMessage: welcomeMessage.trim() || undefined,
        }),
      });
      const data = await safeReadJson(res);
      if (!res.ok || !data?.ok) {
        setError(
          typeof data?.error === "string"
            ? data.error
            : `Unable to send invitation (HTTP ${res.status}). Please try again.`
        );
        return;
      }

      const mailStatus = String(data.mailStatus || "unknown");
      if (mailStatus === "smtp_accepted") {
        setNotice(`Invitation sent successfully to ${email.trim()}.`);
      } else if (mailStatus === "simulated") {
        const preview = typeof data.previewActivationPath === "string" ? ` Local link: ${data.previewActivationPath}` : "";
        setNotice(`Invitation saved in simulation mode (INVITATION_MAIL_DRY_RUN is not set to false).${preview}`);
      } else {
        setNotice(`Invitation saved, but email delivery failed (${mailStatus}). Please retry from the Invitations tab.`);
      }

      setName("");
      setEmail("");
      setClientId("");
      setCompanyName("");
      setWelcomeMessage("");
      setShowInvite(false);
      setTab("invitations");
      await load();
    } catch {
      setError("Network error while sending invitation. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const invitationAction = async (id: number, action: "revoke" | "resend") => {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/portal/invitations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = await safeReadJson(res);
      if (!res.ok) {
        setError(typeof data?.error === "string" ? data.error : "Action failed.");
        return;
      }
      if (action === "revoke") {
        setNotice("Invitation revoked.");
      } else if (data?.mailStatus === "smtp_accepted") {
        setNotice("Invitation resent successfully.");
      } else if (data?.mailStatus === "simulated") {
        const preview = typeof data.previewActivationPath === "string" ? ` Local link: ${data.previewActivationPath}` : "";
        setNotice(`Invitation resent in simulation mode.${preview}`);
      } else {
        setNotice("Invitation rotated, but email delivery failed. Please retry.");
      }
      await load();
    } catch {
      setError("Network error while updating invitation.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 border border-divider bg-white p-8 text-sm text-secondary">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading users &amp; invitations...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-divider bg-white p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("users")}
            className={`rounded-[4px] border px-3 py-1.5 font-mono text-[11px] uppercase ${
              tab === "users" ? "border-carbon bg-carbon text-lime" : "border-divider text-secondary"
            }`}
          >
            All Users ({users.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("invitations")}
            className={`rounded-[4px] border px-3 py-1.5 font-mono text-[11px] uppercase ${
              tab === "invitations" ? "border-carbon bg-carbon text-lime" : "border-divider text-secondary"
            }`}
          >
            Invitations ({invitations.filter((i) => i.lifecycle === "pending").length} pending)
          </button>
          <button
            type="button"
            onClick={load}
            title="Refresh"
            className="rounded-[4px] border border-divider p-1.5 text-secondary hover:text-ink"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setShowInvite((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 rounded-[4px] bg-lime px-3.5 py-2 font-mono text-[11px] font-semibold uppercase text-carbon hover:bg-carbon hover:text-lime"
        >
          <Plus className="h-3.5 w-3.5" /> Invite User
        </button>
      </div>

      {notice && (
        <div role="status" className="break-all border border-forest bg-paper-secondary p-3 text-xs text-forest">
          {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="border border-orange-accessible bg-white p-3 text-xs text-orange-accessible">
          {error}
        </div>
      )}
      {inviteError && tab === "invitations" && (
        <div role="alert" className="border border-orange-accessible bg-white p-3 text-xs text-orange-accessible">
          {inviteError}
        </div>
      )}

      {showInvite && (
        <form onSubmit={handleInvite} className="grid grid-cols-1 gap-4 border border-divider bg-white p-5 sm:grid-cols-2">
          <h3 className="sm:col-span-2 flex items-center gap-2 font-medium text-ink">
            <Mail className="h-4 w-4 text-forest" /> Invite Team Member or Client
          </h3>
          <input required disabled={submitting} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="rounded border border-divider bg-paper px-3 py-2 text-sm disabled:opacity-60" />
          <input required disabled={submitting} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@company.com" className="rounded border border-divider bg-paper px-3 py-2 text-sm disabled:opacity-60" />
          <select disabled={submitting} value={role} onChange={(e) => { setClientId(""); setRole(e.target.value as "project_manager" | "employee" | "client"); }} className="rounded border border-divider bg-paper px-3 py-2 text-sm disabled:opacity-60">
            <option value="project_manager">Project Manager</option>
            <option value="employee">Employee</option>
            <option value="client">Client</option>
          </select>
          {role === "client" && (
            <label className="grid gap-1 text-xs sm:col-span-2">Link client portal to
              <select className="rounded border border-divider bg-paper p-3 text-sm" value={clientId} disabled={submitting}
                onChange={e => {
                  setClientId(e.target.value);
                  const record = clients.find(c => String(c.id) === e.target.value);
                  setEmail(record?.email || "");
                  setCompanyName(record?.company_name || "");
                }}>
                <option value="">New client record on activation</option>
                {clients.filter(c => c.status === "active").map(c =>
                  <option key={c.id} value={c.id}>{c.company_name} · {c.email}</option>)}
              </select>
            </label>
          )}
          <input disabled={submitting} value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company name (optional)" className="rounded border border-divider bg-paper px-3 py-2 text-sm disabled:opacity-60" />
          <textarea disabled={submitting} rows={2} value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value)} placeholder="Optional welcome note" className="sm:col-span-2 rounded border border-divider bg-paper px-3 py-2 text-sm disabled:opacity-60" />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" disabled={submitting} onClick={() => setShowInvite(false)} className="rounded border border-divider px-4 py-2 text-xs disabled:opacity-50">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded bg-carbon px-4 py-2 font-mono text-xs font-semibold uppercase text-lime disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {submitting ? "Sending Invitation..." : "Send Invitation"}
            </button>
          </div>
        </form>
      )}

      {tab === "users" && (
        <div className="overflow-x-auto border border-divider bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-divider bg-paper font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-divider">
              {users.map((u) => {
                const active = Number(u.isActive) !== 0;
                const isPrimaryOwner = u.email.toLowerCase() === "vmakitec@gmail.com";
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium text-ink">{u.name}</td>
                    <td className="px-4 py-3 text-secondary">{u.email}</td>
                    <td className="px-4 py-3">
                      {isPrimaryOwner ? (
                        <span className="inline-block rounded bg-carbon px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-lime">
                          Owner (Locked)
                        </span>
                      ) : (
                        <select value={u.role} onChange={(e) => updateUser(u.id, { role: e.target.value })} className="rounded border border-divider bg-paper px-2 py-1 text-xs">
                          <option value="owner">Owner</option>
                          <option value="project_manager">Project Manager</option>
                          <option value="employee">Employee</option>
                          <option value="client">Client</option>
                        </select>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${active ? "bg-carbon text-lime" : "border border-divider text-secondary"}`}>
                        {active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {isPrimaryOwner ? (
                        <button type="button" disabled title="Primary owner account cannot be deactivated" className="cursor-not-allowed rounded border border-divider bg-paper px-2.5 py-1 font-mono text-[10px] uppercase text-secondary opacity-60">
                          Protected
                        </button>
                      ) : (
                        <button type="button" onClick={() => updateUser(u.id, { isActive: !active })} className="rounded border border-divider px-2.5 py-1 font-mono text-[10px] uppercase text-ink hover:border-ink">
                          {active ? "Deactivate" : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === "invitations" && (
        <div className="overflow-x-auto border border-divider bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-divider bg-paper font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
              <tr>
                <th className="px-4 py-3 font-medium">Name / Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Mail</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-divider">
              {invitations.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-secondary">No invitations sent yet.</td></tr>
              ) : (
                invitations.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{inv.name}</p>
                      <p className="text-xs text-secondary">{inv.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase text-secondary">{inv.role.replace("_", " ")}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${inv.lifecycle === "accepted" ? "bg-carbon text-lime" : inv.lifecycle === "pending" ? "bg-paper-secondary text-forest" : "border border-divider text-secondary"}`}>
                        {inv.lifecycle}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[10px] uppercase text-secondary">{inv.mail_status || "—"}</td>
                    <td className="px-4 py-3">
                      {inv.lifecycle !== "accepted" && (
                        <div className="flex gap-2">
                          <button type="button" onClick={() => invitationAction(inv.id, "resend")} className="inline-flex items-center gap-1 rounded border border-divider px-2 py-1 font-mono text-[10px] uppercase hover:border-ink">
                            <RefreshCw className="h-3 w-3" /> Resend
                          </button>
                          {inv.lifecycle === "pending" && (
                            <button type="button" onClick={() => invitationAction(inv.id, "revoke")} className="inline-flex items-center gap-1 rounded border border-divider px-2 py-1 font-mono text-[10px] uppercase text-secondary hover:text-orange-accessible">
                              <XCircle className="h-3 w-3" /> Revoke
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
