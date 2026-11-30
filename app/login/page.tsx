"use client";
import { useActionState } from "react";
import { login } from "./actions";
export default function LoginPage() {
  const [error, formAction, pending] = useActionState(login, null);
  return <div className="min-h-screen flex items-center justify-center p-6">
    <form action={formAction} className="w-full max-w-sm bg-white rounded-lg border p-8 shadow-sm">
      <h1 className="text-xl font-semibold mb-1">PhaseOne</h1>
      <p className="text-sm text-neutral-500 mb-6">Environmental & social assessment workspace</p>
      <label className="block text-sm font-medium mb-1">Email</label>
      <input name="email" type="email" required className="w-full border rounded px-3 py-2 mb-4 text-sm" placeholder="you@firm.com" />
      <label className="block text-sm font-medium mb-1">Password</label>
      <input name="password" type="password" required className="w-full border rounded px-3 py-2 mb-4 text-sm" />
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      <button disabled={pending} className="w-full bg-neutral-900 text-white rounded py-2 text-sm font-medium disabled:opacity-50">{pending ? "Signing in…" : "Sign in"}</button>
      <p className="text-xs text-neutral-400 mt-4">Private access · Session expires after 12 hours.</p>
    </form>
  </div>;
}
