"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [error, formAction, pending] = useActionState(login, null);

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
          <input id="password" name="password" type="password" autoComplete="current-password" required className="mb-4 w-full border border-neutral-300 px-3 py-3 text-base outline-none focus:border-[#64745f] focus:ring-2 focus:ring-[#dce5d7]" />

          {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}

          <button disabled={pending} className="w-full bg-[#26392c] px-4 py-3 text-sm font-semibold text-white hover:bg-[#344b39] disabled:opacity-50">
            {pending ? "Signing in…" : "Sign in"}
          </button>
          <p className="mt-4 text-xs text-neutral-500">Private access. Your session expires after 12 hours.</p>
        </form>

        <aside className="mt-5 border-l-2 border-[#aab6a4] bg-white/70 px-5 py-4">
          <h2 className="text-sm font-semibold text-[#26392c]">For app testers</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            Use the email address and password shared with you by the PhaseOne administrator. There is no public or shared demo password. If you have not received tester credentials, contact the person who invited you.
          </p>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            Passwords are case-sensitive. Check for extra spaces if sign-in fails.
          </p>
        </aside>
      </div>
    </main>
  );
}
