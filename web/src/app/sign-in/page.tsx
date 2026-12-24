"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();
  const previewOnly = process.env.NEXT_PUBLIC_PORTAL_PREVIEW_ONLY === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading || previewOnly) return;
    setError(null);
    setLoading(true);
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        setError(result.error.message || "Invalid email or password.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Authentication service unavailable. Ensure MySQL and Better Auth are configured.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-paper px-6 py-8 text-ink">
      <div className="flex items-center justify-between border-b border-divider pb-5">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/images/vmakitec-logo.jpg"
            alt="VMAKITEC"
            width={28}
            height={28}
            className="h-7 w-7 rounded-full border border-divider object-cover"
          />
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
            VMAKITEC
          </span>
        </Link>
        <Link
          href="/"
          className="editorial-link font-mono text-[11px] uppercase tracking-[0.08em] text-secondary hover:text-ink"
        >
          ← Return to website
        </Link>
      </div>

      <main className="mx-auto my-16 w-full max-w-md">
        <p className="editorial-label">PRIVATE PORTAL / SIGN IN</p>
        <h1 className="mt-3 text-4xl font-medium tracking-[-0.035em] text-ink">
          Welcome back<span className="text-orange">.</span>
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-secondary">
          Access the VMAKITEC workspace for owners, managers, employees, and invited clients.
        </p>

        {previewOnly && (
          <p role="status" className="mt-6 rounded border border-divider bg-white p-4 text-sm text-ink">
            Preview only. Sign-in is disabled because this build has no test database. Use your local test environment to check dashboard roles.
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          {error && (
            <div role="alert" className="border border-orange-accessible p-3.5 text-sm text-orange-accessible">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="signin-email"
              className="block font-mono text-[11px] uppercase tracking-[0.08em] text-secondary"
            >
              Email Address
            </label>
            <input disabled={previewOnly}
              id="signin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@vmakitec.tech"
              className="mt-1 w-full border-b border-divider bg-transparent py-3 text-[15px] text-ink placeholder:text-secondary/60 focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="signin-password"
                className="block font-mono text-[11px] uppercase tracking-[0.08em] text-secondary"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="font-mono text-[11px] uppercase tracking-[0.06em] text-secondary hover:text-ink"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1">
              <input disabled={previewOnly}
                id="signin-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full border-b border-divider bg-transparent py-3 pr-10 text-[15px] text-ink placeholder:text-secondary/60 focus:border-ink focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-secondary hover:text-ink"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading || previewOnly} className="btn-lime w-full disabled:opacity-60">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-8 border-t border-divider pt-5 text-xs leading-relaxed text-secondary">
          Portal accounts are issued by invitation only. If you are a client or team member
          awaiting access, please contact{" "}
          <a href="mailto:vmakitec@gmail.com" className="text-ink underline">
            vmakitec@gmail.com
          </a>
          .
        </div>
      </main>

      <div className="border-t border-divider pt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
        VMAKITEC Services and Tech Solutions · Chennai
      </div>
    </div>
  );
}
