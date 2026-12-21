"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchMe } from "@/lib/me";

type Created = { pieceId: string; title: string; claimCode: string };

export default function RegisterPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<Created | null>(null);

  useEffect(() => {
    fetchMe().then((result) => {
      if (result.status === "anon") {
        router.replace("/login?next=/register");
      }
    });
  }, [router]);

  async function register() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/pieces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.replace("/login?next=/register");
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Could not register the saree");
        return;
      }
      setCreated(data);
      setTitle("");
    } catch {
      setError("You need a network connection to register a new saree.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto max-w-md px-5 py-6">
        <h1 className="text-xl font-semibold">Register a new saree</h1>
        <p className="mt-1 text-sm text-stone-600">
          Creates the saree&apos;s record, its QR tag and its secret claim code.
        </p>

        <div className="mt-5 rounded-xl border border-stone-300 bg-white p-4">
          <label className="block text-sm">
            Saree name
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Banarasi Karwa silk saree"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
            />
          </label>
          <button
            onClick={register}
            disabled={busy || !title.trim()}
            className="mt-4 w-full rounded-lg bg-stone-800 py-3 text-white disabled:opacity-50"
          >
            {busy ? "Registering…" : "Register saree"}
          </button>
          {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
        </div>

        {created ? (
          <div className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
            <p className="font-semibold text-emerald-900">
              {created.title} is registered
            </p>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/pieces/${created.pieceId}/qr`}
              alt="QR tag"
              className="mx-auto mt-3 h-56 w-56 rounded-lg bg-white p-2"
            />

            <p className="mt-3 text-center text-xs text-stone-600">
              Secret claim code (print inside the tag)
            </p>
            <p className="mt-1 text-center font-mono text-2xl font-semibold tracking-wider">
              {created.claimCode}
            </p>
            <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
              Save this code now. It is shown only once, because the server
              keeps just a scrambled version of it.
            </p>

            <div className="mt-4 space-y-2">
              <a
                href={`/artisan?piece=${created.pieceId}`}
                className="block rounded-lg bg-stone-800 py-3 text-center text-sm font-medium text-white"
              >
                Next: log the making steps →
              </a>
              <a
                href={`/p/${created.pieceId}`}
                className="block rounded-lg border border-stone-300 bg-white py-3 text-center text-sm"
              >
                Preview the buyer page
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
