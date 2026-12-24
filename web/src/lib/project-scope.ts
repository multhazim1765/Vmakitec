import type { Pool, PoolConnection, RowDataPacket } from "mysql2/promise";
import type { SessionUser } from "./auth";
import { getPool } from "./db";

type Database = Pool | PoolConnection;
type Filter = { sql: string; args: (string | number)[] };
const deny: Filter = { sql: "1=0", args: [] };
const all: Filter = { sql: "1=1", args: [] };

// Always use alias p. A task is an implicit employee membership. Reassignment
// removes it immediately, without removing separately granted memberships.
export function projectScope(user: SessionUser): Filter {
  switch (user.role) {
    case "owner": return all;
    case "project_manager": return {
      sql: `(p.manager_id = ? OR EXISTS (
        SELECT 1 FROM project_members pm WHERE pm.project_id = p.id
        AND pm.user_id = ? AND pm.member_role = 'manager'))`,
      args: [user.id, user.id],
    };
    case "employee": return {
      sql: `(EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = p.id
             AND pm.user_id = ? AND pm.member_role = 'employee')
        OR EXISTS (SELECT 1 FROM tasks mine WHERE mine.project_id = p.id AND mine.assigned_to = ?))`,
      args: [user.id, user.id],
    };
    case "client": return user.clientId ? { sql: "p.client_id = ?", args: [user.clientId] } : deny;
    default: return deny;
  }
}

export async function canAccessProject(user: SessionUser, id: number, db: Database = getPool()) {
  const scope = projectScope(user);
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT p.id FROM internal_projects p WHERE p.id = ? AND ${scope.sql}`,
    [id, ...scope.args]
  );
  return rows.length > 0;
}

// Alias c. A newly created client must be selectable before its first project.
export function clientScope(user: SessionUser): Filter {
  if (user.role === "owner") return all;
  if (user.role !== "project_manager") return deny;
  const scope = projectScope(user);
  return {
    sql: `(EXISTS (SELECT 1 FROM internal_projects p WHERE p.client_id = c.id AND ${scope.sql})
      OR EXISTS (SELECT 1 FROM activity_logs a WHERE a.entity_type = 'client'
         AND a.entity_id = CAST(c.id AS CHAR) AND a.action = 'client.created' AND a.actor_id = ?)
      OR EXISTS (SELECT 1 FROM \`user\` contact WHERE contact.clientId = c.id
         AND contact.role = 'client' AND contact.reporting_manager_id = ?))`,
    args: [...scope.args, user.id, user.id],
  };
}

// Managers can assign their own team and staff still in the shared pool.
export function assigneeScope(user: SessionUser): Filter {
  if (user.role === "owner") return { sql: "u.role IN ('owner','project_manager','employee')", args: [] };
  if (user.role !== "project_manager") return deny;
  return {
    sql: `(u.id = ? OR (u.role = 'employee' AND (
      u.reporting_manager_id = ? OR EXISTS (SELECT 1 FROM manager_team_members mt
        WHERE mt.member_id = u.id AND mt.manager_id = ?)
      OR (u.reporting_manager_id IS NULL AND NOT EXISTS (
        SELECT 1 FROM manager_team_members mt WHERE mt.member_id = u.id)))))`,
    args: [user.id, user.id, user.id],
  };
}

export async function validAssignee(db: Database, actor: SessionUser, projectId: number, id: string) {
  const filter = assigneeScope(actor);
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT u.id FROM \`user\` u WHERE u.id = ? AND u.isActive = 1 AND u.archived_at IS NULL
     AND ${filter.sql} AND (u.role <> 'project_manager' OR EXISTS (
       SELECT 1 FROM internal_projects p WHERE p.id = ? AND (p.manager_id = u.id OR EXISTS (
        SELECT 1 FROM project_members pm WHERE pm.project_id = p.id AND pm.user_id = u.id AND pm.member_role = 'manager'))))`,
    [id, ...filter.args, projectId]
  );
  return rows.length > 0;
}
