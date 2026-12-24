"use client";

import { useState } from "react";

function safeNext(): string {
  const n = new URLSearchParams(window.location.search).get("next") ?? "/home";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/home";
}

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function login() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.attemptsLeft !== undefined
            ? `${data.error} ${data.attemptsLeft} tries left.`
            : data.error ?? "Could not log in"
        );
        setPin("");
        return;
      }
      window.location.href = safeNext();
    } catch {
      setError("You need a network connection to log in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto max-w-md px-5 py-10">
        <p className="text-xs uppercase tracking-widest text-stone-500">Pramaan</p>
        <h1 className="mt-1 text-2xl font-semibold">Weaver login</h1>
        <p className="mt-1 text-sm text-stone-600">
          Enter your mobile number and 4-digit PIN. You stay logged in on this phone.
        </p>

        <div className="mt-5 space-y-4 rounded-xl border border-stone-300 bg-white p-4">
          <label className="block text-sm">
            Mobile number
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              inputMode="numeric"
              autoComplete="tel"
              placeholder="10-digit number"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3 text-lg tracking-wide"
            />
          </label>

          <label className="block text-sm">
            PIN
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              inputMode="numeric"
              type="password"
              autoComplete="off"
              placeholder="••••"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3 text-center text-xl tracking-[0.5em]"
            />
          </label>

          <button
            onClick={login}
            disabled={busy || phone.length !== 10 || pin.length !== 4}
            className="w-full rounded-lg bg-stone-800 py-3 text-white disabled:opacity-50"
          >
            {busy ? "Checking…" : "Log in"}
          </button>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
        </div>

        <details className="mt-6 rounded-xl border border-stone-300 bg-white p-4 text-sm">
          <summary className="cursor-pointer font-medium text-stone-700">Judges: demo logins</summary>
          <ul className="mt-3 space-y-1 text-stone-700">
            <li>Ramesh Yadav: 9000000001 · PIN 4821</li>
            <li>Shabnam Ansari: 9000000002 · PIN 7364</li>
            <li>Kailash Maurya: 9000000003 · PIN 2950</li>
          </ul>
          <p className="mt-3 text-xs text-stone-500">
            Prototype only. A real rollout would use an SMS code and enrolment through the
            weavers&apos; group.
          </p>
        </details>
      </div>
    </main>
  );
}