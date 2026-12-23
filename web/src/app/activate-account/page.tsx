"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

function ActivateForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";

  const [checking, setChecking] = useState(true);
  const [invite, setInvite] = useState<{ name: string; email: string; role: string; companyName?: string | null } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("Missing activation token.");
      setChecking(false);
      return;
    }
    fetch(`/api/portal/activate?token=${encodeURIComponent(token)}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok || !d.valid) throw new Error(d.error || "Invalid or expired invitation.");
        setInvite(d);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Invalid activation link."))
      .finally(() => setChecking(false));
  }, [token]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/portal/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to activate account.");
        return;
      }
      setDone(true);
      setTimeout(() => router.push("/sign-in"), 1800);
    } catch {
      setError("Network error while activating your account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto my-14 w-full max-w-md">
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-forest">
        VMAKITEC PORTAL / ACTIVATION
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-ink">
        Activate your account.
      </h1>

      {checking && <p className="mt-6 text-sm text-secondary">Verifying invitation...</p>}

      {!checking && done && (
        <div className="mt-6 rounded border border-forest bg-paper-secondary p-5 text-sm text-forest">
          Account activated! Redirecting you to sign in...
        </div>
      )}

      {!checking && !done && error && !invite && (
        <div role="alert" className="mt-6 rounded border border-orange-accessible bg-white p-4 text-sm text-orange-accessible">
          {error}
        </div>
      )}

      {!checking && !done && invite && (
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {error && (
            <div role="alert" className="rounded border border-orange-accessible p-3 text-sm text-orange-accessible">
              {error}
            </div>
          )}

          <div className="rounded border border-divider bg-white p-4 text-sm">
            <p className="text-ink font-medium">{invite.name}</p>
            <p className="text-secondary">{invite.email}</p>
            <p className="mt-2 inline-block rounded bg-carbon px-2 py-0.5 font-mono text-[10px] uppercase text-lime">
              Role: {invite.role.replace("_", " ")}
            </p>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-secondary">New Password</label>
            <div className="relative mt-1">
              <input
                type={show ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full border-b border-divider bg-transparent py-2.5 pr-10 text-sm focus:border-ink focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-secondary"
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-secondary">Confirm Password</label>
            <input
              type={show ? "text" : "password"}
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter password"
              className="mt-1 w-full border-b border-divider bg-transparent py-2.5 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-lime w-full disabled:opacity-60">
            {submitting ? "Activating..." : "Activate Account & Sign In"}
          </button>
        </form>
      )}
    </main>
  );
}

export default function ActivateAccountPage() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-paper px-6 py-8 text-ink">
      <div className="flex items-center justify-between border-b border-divider pb-5">
        <Link href="/" className="flex items-center gap-2.5">
          <img src="/images/vmakitec-logo.jpg" alt="VMAKITEC" width={28} height={28} className="h-7 w-7 rounded-full border border-divider object-cover" />
          <span className="text-[15px] font-semibold tracking-[-0.02em]">VMAKITEC</span>
        </Link>
        <Link href="/sign-in" className="font-mono text-[11px] uppercase text-secondary hover:text-ink">
          Sign in →
        </Link>
      </div>
      <Suspense fallback={<p className="text-center text-sm text-secondary">Loading...</p>}>
        <ActivateForm />
      </Suspense>
      <div className="border-t border-divider pt-4 font-mono text-[11px] uppercase text-secondary">
        VMAKITEC · WE MAKE IT EASY
      </div>
    </div>
  );
}
