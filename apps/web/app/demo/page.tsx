"use client";

import { useState } from "react";

export default function DemoPage() {
  const [pieceId, setPieceId] = useState("");
  const [stamp, setStamp] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function call(url: string, body?: object) {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();
      if (!res.ok) setMsg(data.error ?? "Something went wrong");
      return data;
    } finally {
      setBusy(false);
    }
  }

  async function createSandbox() {
    const data = await call("/api/demo/sandbox");
    if (data?.pieceId) {
      setPieceId(data.pieceId);
      setStamp((s) => s + 1);
    }
  }

  async function forge(mode: "edit" | "edit_and_rehash") {
    const data = await call("/api/demo/tamper", { pieceId, mode });
    if (data?.ok) setStamp((s) => s + 1);
  }

  const CITIES = ["Varanasi", "Mumbai", "Delhi", "Chennai"];

  async function simulateScan(city: string) {
    const data = await call("/api/demo/scan", { pieceId, city });
    if (data?.ok) setStamp((s) => s + 1);
  }

  const btn =
    "rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-40";

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto max-w-4xl px-5 py-8">
        <p className="text-xs uppercase tracking-widest text-stone-500">Pramaan · Live tamper demo</p>
        <h1 className="mt-1 text-2xl font-semibold">Can a forger fool the passport?</h1>
        <p className="mt-1 text-sm text-stone-600">
          Create a sandbox saree, then try to forge its history. The buyer view on the right
          re-checks every hash and signature each time it loads.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button onClick={createSandbox} disabled={busy} className={`${btn} bg-stone-800 text-white`}>
            1. Create sandbox saree
          </button>
          <button
            onClick={() => forge("edit")}
            disabled={busy || !pieceId}
            className={`${btn} bg-red-700 text-white`}
          >
            2. Forge: edit a note
          </button>
          <button
            onClick={() => forge("edit_and_rehash")}
            disabled={busy || !pieceId}
            className={`${btn} bg-red-900 text-white`}
          >
            3. Forge smarter: edit + recompute hashes
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-stone-600">4. A copied tag gets scanned in:</span>
          {CITIES.map((c) => (
            <button
              key={c}
              onClick={() => simulateScan(c)}
              disabled={busy || !pieceId}
              className={`${btn} border border-stone-400 bg-white text-stone-800`}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-stone-500">
          After the fourth city, the buyer view shows a copied-tag warning.
        </p>

        {msg ? <p className="mt-3 text-sm text-red-700">{msg}</p> : null}

        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_380px]">
          <div className="space-y-3 text-sm text-stone-700">
            <p><span className="font-semibold">After step 1:</span> green. Four signed steps.</p>
            <p>
              <span className="font-semibold">After step 2:</span> red. Editing one note changes its
              hash, so the chain breaks at that step.
            </p>
            <p>
              <span className="font-semibold">After step 3:</span> the forger fixes every hash so the
              chain looks fine, but still fails, because only the server&apos;s private key can sign.
              Make a fresh sandbox to run it again.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-300 bg-white">
            {pieceId ? (
              <iframe key={stamp} src={`/p/${pieceId}`} className="h-[640px] w-full" title="Buyer view" />
            ) : (
              <p className="p-6 text-sm text-stone-500">Create a sandbox saree to see the buyer view.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
