"use client";

import { useActionState, useEffect, useState } from "react";
import { login } from "./actions";
import Link from "next/link";

export default function LoginPage() {
  const [error, formAction, pending] = useActionState(login, null);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (!pending && error) setShakeKey((current) => current + 1);
  }, [pending, error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f3ec] p-5 sm:p-8">
      <div className="w-full max-w-md">
        <form action={formAction} className="w-full bg-white p-7 shadow-sm sm:p-9">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#64745f]">Environmental assessment workspace</p>
          <h1 className="mb-1 text-2xl font-semibold tracking-tight text-[#202b23]">PhaseOne</h1>
          <p className="mb-7 text-sm leading-6 text-neutral-600">Sign in to continue to your organisation's workspace.</p>

          <label htmlFor="email" className="mb-1 block text-sm font-semibold text-neutral-800">Email</label>
          <input id="email" name="email" type="email" autoComplete="username" required className="mb-5 w-full border border-neutral-300 px-3 py-3 text-base outline-none focus:border-[#64745f] focus:ring-2 focus:ring-[#dce5d7]" placeholder="you@firm.com" />

          <label htmlFor="password" className="mb-1 block text-sm font-semibold text-neutral-800">Password</label>
          <input key={shakeKey} id="password" name="password" type="password" autoComplete="current-password" required aria-invalid={Boolean(error)} aria-describedby={error ? "login-error" : undefined} className={"mb-4 w-full border px-3 py-3 text-base outline-none focus:ring-2 focus:ring-[#dce5d7] " + (error ? "phaseone-invalid-password animate-[phaseone-shake_420ms_ease-in-out] border-red-600 focus:border-red-600" : "border-neutral-300 focus:border-[#64745f]")} />

          {error && <p id="login-error" role="alert" className="mb-4 text-sm font-medium text-red-700">{error}</p>}

          <button disabled={pending} className="w-full bg-[#26392c] px-4 py-3 text-sm font-semibold text-white hover:bg-[#344b39] disabled:opacity-50">
            {pending ? "Signing in…" : "Sign in"}
          </button>
          <p className="mt-4 text-xs text-neutral-500">Private access. Your session expires after 12 hours.</p>
        </form>

        <div className="mt-5 bg-white/80 px-5 py-4">
          <p className="text-sm text-neutral-700">New to PhaseOne?</p>
          <Link href="/signup" className="mt-2 inline-flex min-h-11 items-center justify-center bg-[#26392c] px-5 text-sm font-semibold text-white hover:bg-[#344b39]">Create an organisation workspace</Link>
          <p className="mt-3 text-xs leading-5 text-neutral-500">If your firm already has a workspace, ask its owner for an invitation rather than creating a duplicate organisation.</p>
        </div>
      </div>
    </main>
  );
}
