import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-paper px-6 py-8 text-ink">
      <div className="flex items-center justify-between border-b border-divider pb-5">
        <Link href="/" className="text-[15px] font-semibold tracking-[-0.02em]">
          VMAKITEC
        </Link>
        <Link href="/sign-in" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary hover:text-ink">
          ← Back to sign in
        </Link>
      </div>
      <main className="mx-auto my-auto w-full max-w-md py-16">
        <p className="editorial-label">ACCOUNT RECOVERY</p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em]">
          Password recovery<span className="text-orange">.</span>
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-secondary">
          For security, password resets for invitation-only portal accounts are processed once SMTP
          is enabled on your deployment environment, or directly by your workspace owner.
        </p>
        <div className="mt-8 border-t border-divider pt-6">
          <a href="mailto:vmakitec@gmail.com?subject=Portal%20Password%20Reset" className="btn-ink">
            Request reset via studio owner
          </a>
        </div>
      </main>
      <div className="border-t border-divider pt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
        VMAKITEC
      </div>
    </div>
  );
}
