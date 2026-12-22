import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSessionUser } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getServerSessionUser();
  if (!user) redirect("/sign-in");

  return (
    <div className="min-h-screen bg-paper px-6 py-10 text-ink">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between border-b border-divider pb-5">
          <p className="editorial-label">ACCOUNT / PROFILE</p>
          <Link href="/dashboard" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary hover:text-ink">
            ← Back to dashboard
          </Link>
        </div>

        <h1 className="mt-8 text-4xl font-medium tracking-[-0.03em]">
          {user.name}
          <span className="text-orange">.</span>
        </h1>

        <dl className="mt-8 divide-y divide-divider border-y border-divider text-sm">
          <div className="flex justify-between py-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">Email</dt>
            <dd className="text-ink">{user.email}</dd>
          </div>
          <div className="flex justify-between py-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">Role</dt>
            <dd className="font-mono text-xs uppercase tracking-[0.06em] text-orange-accessible">
              {(user.role || "client").replace("_", " ")}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
