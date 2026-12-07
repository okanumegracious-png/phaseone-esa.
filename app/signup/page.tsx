"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup } from "./actions";

export default function SignupPage() {
  const [error, formAction, pending] = useActionState(signup, null);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f3ec] p-5 sm:p-8">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold tracking-tight text-[#202b23]">PhaseOne</Link>
          <Link href="/login" className="text-sm font-semibold text-[#315b3c] underline underline-offset-4">Already have an account?</Link>
        </div>
        <form action={formAction} className="w-full bg-white p-7 shadow-sm sm:p-9">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#64745f]">Get started</p>
          <h1 className="text-2xl font-bold tracking-tight text-[#202b23]">Create your organisation workspace</h1>
          <p className="mb-7 mt-2 text-sm leading-6 text-neutral-600">Set up your firm's private PhaseOne workspace. You'll become its organisation owner and can invite your team as access management becomes available.</p>

          <label htmlFor="organizationName" className="mb-1 block text-sm font-semibold text-neutral-800">Organisation or firm name</label>
          <input id="organizationName" name="organizationName" type="text" autoComplete="organization" required maxLength={120} className="mb-5 w-full border border-neutral-300 px-3 py-3 text-base outline-none focus:border-[#64745f] focus:ring-2 focus:ring-[#dce5d7]" placeholder="Your environmental consultancy" />

          <label htmlFor="fullName" className="mb-1 block text-sm font-semibold text-neutral-800">Your full name</label>
          <input id="fullName" name="fullName" type="text" autoComplete="name" required maxLength={100} className="mb-5 w-full border border-neutral-300 px-3 py-3 text-base outline-none focus:border-[#64745f] focus:ring-2 focus:ring-[#dce5d7]" placeholder="Your name" />

          <label htmlFor="email" className="mb-1 block text-sm font-semibold text-neutral-800">Work email</label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} className="mb-5 w-full border border-neutral-300 px-3 py-3 text-base outline-none focus:border-[#64745f] focus:ring-2 focus:ring-[#dce5d7]" placeholder="you@firm.com" />

          <label htmlFor="password" className="mb-1 block text-sm font-semibold text-neutral-800">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required className="mb-5 w-full border border-neutral-300 px-3 py-3 text-base outline-none focus:border-[#64745f] focus:ring-2 focus:ring-[#dce5d7]" />

          <label htmlFor="confirmPassword" className="mb-1 block text-sm font-semibold text-neutral-800">Confirm password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required className="mb-5 w-full border border-neutral-300 px-3 py-3 text-base outline-none focus:border-[#64745f] focus:ring-2 focus:ring-[#dce5d7]" />

          {error && <p role="alert" className="mb-4 text-sm leading-6 text-red-700">{error}</p>}

          <button disabled={pending} className="w-full bg-[#26392c] px-4 py-3 text-sm font-semibold text-white hover:bg-[#344b39] disabled:opacity-50">
            {pending ? "Creating your workspace…" : "Create workspace"}
          </button>
          <p className="mt-4 text-xs leading-5 text-neutral-500">Your organisation's records are separated from other workspaces. By creating an account, you agree to use PhaseOne only for work you are authorised to manage.</p>
        </form>
        <p className="mt-5 text-center text-xs text-neutral-500"><Link href="/" className="underline underline-offset-4">Back to PhaseOne</Link></p>
      </div>
    </main>
  );
}
