"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Weaver = { id: string; name: string; group_name: string | null };

function safeNext(): string {
  const next =
    new URLSearchParams(window.location.search).get("next") ?? "/artisan";
  try {
    const n =
      new URLSearchParams(window.location.search).get("next") ?? "/home";
    return n.startsWith("/") && !n.startsWith("//") ? n : "/home";
  } catch {
    return "/artisan";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [weavers, setWeavers] = useState<Weaver[]>([]);
  const [artisanId, setArtisanId] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/auth/weavers")
      .then((r) => r.json())
      .then((d) => setWeavers(d.weavers))
      .catch(() => setLoadError(true))
      .finally(() => setLoaded(true));
  }, []);

  async function login() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artisanId, pin }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(
          data.attemptsLeft !== undefined
            ? `${data.error} ${data.attemptsLeft} tries left.`
            : (data.error ?? "Could not log in"),
        );
        setPin("");
        return;
      }
      setArtisanId("");
      setPin("");
      router.replace(safeNext());
    } catch {
      setError("You need a network connection to log in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto max-w-md px-5 py-8">
        <h1 className="text-xl font-semibold">Weaver login</h1>
        <p className="mt-1 text-sm text-stone-600">
          Choose your name and enter your 4-digit PIN. You stay logged in on
          this phone.
        </p>

        <div className="mt-5 space-y-4 rounded-xl border border-stone-300 bg-white p-4">
          {loadError ? (
            <p className="text-sm text-red-700">
              You need a network connection to log in.
            </p>
          ) : null}
          {loaded && !loadError && weavers.length === 0 ? (
            <p className="text-sm text-amber-700">
              No weaver accounts found. Please try again later.
            </p>
          ) : null}

          <label className="block text-sm">
            Who are you?
            <select
              value={artisanId}
              onChange={(event) => setArtisanId(event.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
            >
              <option value="">Select your name…</option>
              {weavers.map((weaver) => (
                <option key={weaver.id} value={weaver.id}>
                  {weaver.name}
                  {weaver.group_name ? ` · ${weaver.group_name}` : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            PIN
            <input
              value={pin}
              onChange={(event) =>
                setPin(event.target.value.replace(/\D/g, "").slice(0, 4))
              }
              inputMode="numeric"
              type="password"
              autoComplete="off"
              placeholder="••••"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3 text-center text-xl tracking-[0.5em]"
            />
          </label>

          <button
            onClick={login}
            disabled={busy || !artisanId || pin.length !== 4}
            className="w-full rounded-lg bg-stone-800 py-3 text-white disabled:opacity-50"
          >
            {busy ? "Checking…" : "Log in"}
          </button>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
        </div>

        <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <p className="font-semibold">Demo accounts (prototype only)</p>
          <p className="mt-1">
            Ramesh Yadav: 4821 · Shabnam Ansari: 7364 · Kailash Maurya: 2950
          </p>
          <p className="mt-1">
            A real rollout would use phone OTP and weavers-group enrolment.
          </p>
        </div>
      </div>
    </main>
  );
}
