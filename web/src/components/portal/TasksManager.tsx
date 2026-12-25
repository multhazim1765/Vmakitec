"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";

interface TaskRow {
  id: number;
  project_id: number;
  project_name: string;
  project_ref?: string | null;
  title: string;
  description?: string | null;
  assigned_to?: string | null;
  assignee_name?: string | null;
  status: "todo" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  due_date?: string | null;
}

interface OptionProject {
  manager_id?: string;
  id: number;
  name: string;
}

interface OptionUser {
  id: string;
  name: string;
  role: string;
}

const COLUMNS: Array<{ key: TaskRow["status"]; label: string }> = [
  { key: "todo", label: "To Do" },
  { key: "in_progress", label: "In Progress" },
  { key: "review", label: "In Review" },
  { key: "done", label: "Completed" },
];

export function TasksManager({ role }: { role: string }) {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [projects, setProjects] = useState<OptionProject[]>([]);
  const [employees, setEmployees] = useState<OptionUser[]>([]);
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [projectId, setProjectId] = useState("");
  const [title, setTitle] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [priority, setPriority] = useState<TaskRow["priority"]>("medium");
  const [dueDate, setDueDate] = useState("");

  const canManage = role === "owner" || role === "project_manager";

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const reqs: Array<Promise<Response>> = [fetch("/api/portal/tasks")];
      if (canManage) {
        reqs.push(fetch("/api/portal/projects"), fetch("/api/portal/team"));
      }
      const res = await Promise.all(reqs);
      if (res.some(r => !r.ok)) throw new Error("Task data unavailable");
      const tData = await res[0].json();
      setTasks(tData.tasks || []);
      if (canManage && res[1] && res[2]) {
        const pData = await res[1].json();
        const tmData = await res[2].json();
        const pList = pData.projects || [];
        setProjects(pList);
        setEmployees(tmData.employees || []);
        setProjectId(prev => prev || String(pList[0]?.id ?? ""));
      }
    } catch {
      setError("Unable to load tasks.");
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), 10000);
    return () => clearInterval(timer);
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setNotice(null);
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/portal/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: Number(projectId),
          title: title.trim(),
          assignedTo: assignedTo || null,
          priority,
          dueDate: dueDate || null,
        }),
      }).catch(() => null);
      if (!res) {
        setError("Connection interrupted. Refresh to confirm before retrying.");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to create task.");
        return;
      }
      setTitle("");
      setDueDate("");
      setShowCreate(false);
      setNotice("Task created and project progress updated.");
      await load(true);
    } finally {
      setCreating(false);
    }
  };

  const updateTask = async (id: number, change: { status: TaskRow["status"] } | { assignedTo: string | null }) => {
    if (updatingId === id) return;
    setNotice(null);
    setError(null);
    setUpdatingId(id);
    try {
      const res = await fetch("/api/portal/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...change }),
      }).catch(() => null);
      if (!res) {
        setError("Connection interrupted. Refresh to confirm before retrying.");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to update task.");
        return;
      }
      setNotice("status" in change ? "Task status updated." : "Assignment updated. Task returned to To Do.");
      await load(true);
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteTask = async (task: TaskRow) => {
    if (updatingId === task.id) return;
    setNotice(null);
    setError(null);
    setUpdatingId(task.id);
    try {
      const res = await fetch(`/api/portal/tasks?id=${task.id}`, { method: "DELETE" }).catch(() => null);
      if (!res) {
        setError("Connection interrupted. Please refresh.");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to delete task.");
        return;
      }
      setNotice(`Removed task "${task.title}".`);
      await load(true);
    } finally {
      setUpdatingId(null);
    }
  };

  function eligible(id: number) {
    const manager = projects.find(p => Number(p.id) === id)?.manager_id;
    return employees.filter(u => u.role !== "project_manager" || u.id === manager || role === "project_manager");
  }

  function assignmentControl(task: TaskRow) {
    if (!canManage || task.status === "done") return <span className="block text-xs">{task.assignee_name || "Unassigned"}</span>;
    const people = eligible(Number(task.project_id));
    return (
      <select aria-label={`Assign ${task.title}`} value={task.assigned_to || ""} disabled={updatingId === task.id}
        onChange={e => updateTask(task.id, { assignedTo: e.target.value || null })}
        className="my-1 w-full cursor-pointer rounded border border-divider bg-white px-2 py-1.5 text-xs transition-colors hover:border-ink focus:border-forest focus:outline-none disabled:cursor-wait disabled:opacity-60">
        <option value="">Unassigned</option>
        {task.assigned_to && !people.some(u => u.id === task.assigned_to) && (
          <option disabled value={task.assigned_to}>{task.assignee_name || "Previous assignee"}</option>
        )}
        {people.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
      </select>
    );
  }

  function statusControl(task: TaskRow) {
    if (!canManage && task.status === "done") return <span className="text-xs text-forest">Completed</span>;
    return (
      <select aria-label={`Status for ${task.title}`} value={task.status} disabled={updatingId === task.id}
        onChange={e => updateTask(task.id, { status: e.target.value as TaskRow["status"] })}
        className="w-full cursor-pointer rounded border border-divider bg-paper px-2 py-1.5 text-xs transition-colors hover:border-ink focus:border-forest focus:outline-none disabled:cursor-wait disabled:opacity-60">
        {(canManage || task.status === "todo") && <option value="todo">To Do</option>}
        <option value="in_progress">{task.status === "todo" ? "Start work" : "In Progress"}</option>
        {(canManage || task.status !== "todo") && <option value="review">{task.status === "review" ? "In Review" : "Submit for review"}</option>}
        {canManage && (task.status === "review" || task.status === "done") &&
          <option value="done">{task.status === "review" ? "Approve completion" : "Completed"}</option>}
      </select>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 border border-divider bg-white p-8 text-sm text-secondary">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading tasks...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-divider bg-white p-4">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setView("kanban")} className={`cursor-pointer rounded-[4px] border px-3 py-1.5 font-mono text-[11px] uppercase transition-all active:scale-[0.97] ${view === "kanban" ? "border-carbon bg-carbon text-lime" : "border-divider text-secondary hover:border-ink hover:text-ink"}`}>
            Kanban
          </button>
          <button type="button" onClick={() => setView("list")} className={`cursor-pointer rounded-[4px] border px-3 py-1.5 font-mono text-[11px] uppercase transition-all active:scale-[0.97] ${view === "list" ? "border-carbon bg-carbon text-lime" : "border-divider text-secondary hover:border-ink hover:text-ink"}`}>
            List ({tasks.length})
          </button>
          <button type="button" onClick={() => load(true)} disabled={refreshing} title="Refresh" className="cursor-pointer rounded-[4px] border border-divider p-2 text-secondary transition-all hover:border-ink hover:text-ink active:scale-95 disabled:opacity-60">
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
        {canManage && (
          <button type="button" onClick={() => setShowCreate((v) => !v)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-lime px-3.5 py-2 font-mono text-[11px] font-semibold uppercase text-carbon transition-all hover:bg-carbon hover:text-lime active:scale-[0.97]">
            <Plus className="h-3.5 w-3.5" /> Create Task
          </button>
        )}
      </div>

      {notice && <div role="status" className="border border-forest bg-paper-secondary p-3 text-xs text-forest">{notice}</div>}
      {error && <div role="alert" className="border border-orange-accessible bg-white p-3 text-xs text-orange-accessible">{error}</div>}

      {showCreate && canManage && (
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 border border-divider bg-white p-5 sm:grid-cols-2">
          <h3 className="sm:col-span-2 font-medium text-ink">New Task</h3>
          <select required value={projectId} onChange={(e) => {setProjectId(e.target.value); setAssignedTo("");}} className="rounded border border-divider bg-paper px-3 py-2 text-sm">
            {projects.length === 0 ? <option value="">Create a project first</option> : projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title *" className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} className="rounded border border-divider bg-paper px-3 py-2 text-sm">
            <option value="">Unassigned</option>
            {eligible(Number(projectId)).map((u) => <option key={u.id} value={u.id}>{u.name} ({u.role.replace("_", " ")})</option>)}
          </select>
          <div className="flex gap-2">
            <select value={priority} onChange={(e) => setPriority(e.target.value as TaskRow["priority"])} className="flex-1 rounded border border-divider bg-paper px-3 py-2 text-sm">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="rounded border border-divider bg-paper px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" disabled={creating} onClick={() => setShowCreate(false)} className="cursor-pointer rounded border border-divider px-4 py-2 text-xs transition-all hover:border-ink active:scale-[0.97] disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={!projectId || creating} className="inline-flex cursor-pointer items-center gap-2 rounded bg-carbon px-4 py-2 font-mono text-xs font-semibold uppercase text-lime transition-all hover:bg-forest hover:text-white active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60">
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {creating ? "Saving..." : "Save Task"}
            </button>
          </div>
        </form>
      )}

      {view === "kanban" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key);
            return (
              <div key={col.key} className="border border-divider bg-paper/60 p-3">
                <div className="mb-3 flex items-center justify-between border-b border-divider pb-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-ink">{col.label}</span>
                  <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] text-secondary">{colTasks.length}</span>
                </div>
                <div className="space-y-2.5">
                  {colTasks.length === 0 ? (
                    <p className="py-4 text-center text-xs text-secondary">Empty</p>
                  ) : (
                    colTasks.map((t) => (
                      <div key={t.id} className="border border-divider bg-white p-3 transition-shadow hover:shadow-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase text-forest">{t.project_ref || `PRJ-${t.project_id}`}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded border border-divider px-1.5 py-0.5 font-mono text-[9px] uppercase text-secondary">{t.priority}</span>
                            {canManage && (
                              <button
                                type="button"
                                disabled={updatingId === t.id}
                                onClick={() => deleteTask(t)}
                                title="Delete task"
                                aria-label={`Delete ${t.title}`}
                                className="cursor-pointer rounded p-1 text-secondary transition-colors hover:bg-paper-secondary hover:text-orange-accessible active:scale-90 disabled:opacity-50"
                              >
                                {updatingId === t.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-1.5 text-sm font-medium text-ink">{t.title}</p>
                        <p className="mt-1 text-[11px] text-secondary">{t.due_date ? `Due ${t.due_date.slice(0, 10)}` : ""}</p>
                        {assignmentControl(t)}
                        {statusControl(t)}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto border border-divider bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-divider bg-paper font-mono text-[11px] uppercase text-secondary">
              <tr>
                <th className="px-4 py-3">Task</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Assignee</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                {canManage && <th className="px-4 py-3 text-right">Delete</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-divider">
              {tasks.map((t) => (
                <tr key={t.id} className="transition-colors hover:bg-paper/50">
                  <td className="px-4 py-3 font-medium text-ink">{t.title}</td>
                  <td className="px-4 py-3 text-xs text-secondary">{t.project_name}</td>
                  <td className="px-4 py-3 text-xs text-secondary">{assignmentControl(t)}</td>
                  <td className="px-4 py-3 font-mono text-[10px] uppercase">{t.priority}</td>
                  <td className="px-4 py-3">
                    {statusControl(t)}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={updatingId === t.id}
                        onClick={() => deleteTask(t)}
                        title="Delete task"
                        aria-label={`Delete ${t.title}`}
                        className="cursor-pointer rounded p-1.5 text-secondary transition-colors hover:bg-paper-secondary hover:text-orange-accessible active:scale-90 disabled:opacity-50"
                      >
                        {updatingId === t.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
