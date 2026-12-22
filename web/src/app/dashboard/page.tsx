import { redirect } from "next/navigation";
import { getServerSessionUser } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/DashboardShell";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getServerSessionUser();
  if (!user) {
    redirect("/sign-in");
  }

  return (
    <DashboardShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || "client",
      }}
    />
  );
}
