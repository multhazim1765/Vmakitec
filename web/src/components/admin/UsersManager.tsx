"use client";

import { useEffect, useState } from "react";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: number | boolean;
  emailVerified: number | boolean;
  createdAt: string;
}

export function UsersManager() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to load users");
      setUsers(data.users || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateUser = async (id: string, patch: { role?: string; isActive?: boolean }) => {
    setError(null);
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to update user.");
      return;
    }
    load();
  };

  if (loading) {
    return <div className="border border-divider bg-white p-8 text-sm text-secondary">Loading users...</div>;
  }

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="border border-orange-accessible bg-white p-3 text-xs text-orange-accessible">
          {error}
        </div>
      )}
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
                      <select
                        value={u.role}
                        onChange={(e) => updateUser(u.id, { role: e.target.value })}
                        className="rounded border border-divider bg-paper px-2 py-1 text-xs"
                      >
                        <option value="owner">Owner</option>
                        <option value="project_manager">Project Manager</option>
                        <option value="employee">Employee</option>
                        <option value="client">Client</option>
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
                        active ? "bg-carbon text-lime" : "border border-divider text-secondary"
                      }`}
                    >
                      {active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {isPrimaryOwner ? (
                      <button
                        type="button"
                        disabled
                        title="Primary owner account cannot be deactivated"
                        className="cursor-not-allowed rounded border border-divider bg-paper px-2.5 py-1 font-mono text-[10px] uppercase text-secondary opacity-60"
                      >
                        Protected
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateUser(u.id, { isActive: !active })}
                        className="rounded border border-divider px-2.5 py-1 font-mono text-[10px] uppercase text-ink hover:border-ink"
                      >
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
    </div>
  );
}
