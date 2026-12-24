"use client";

import { useState } from "react";
import { WEAVE_TYPES } from "@/lib/weaves";

type Created = { pieceId: string; title: string; claimCode: string };

export default function NewSaree({
  onBack,
  onOpen,
}: {
  onBack: () => void;
  onOpen: (id: string) => void;
}) {
  const [weave, setWeave] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<Created | null>(null);
  const [copied, setCopied] = useState(false);

  async function register() {
    if (!navigator.onLine) {
      setError("You need a network connection to register a saree, because its secret code is made by the server.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/pieces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weave, label }),
      });
      if (res.status === 401) {
        window.location.href = "/login?next=/home";
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not register the saree.");
        return;
      }
      setCreated(data);
    } catch {
      setError("Network problem. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyCode() {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.claimCode);
      setCopied(true);
    } catch {
      /* clipboard blocked: the code is still on screen */
    }
  }

  if (created) {
    return (
      <div>
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4">
          <p className="font-semibold text-emerald-900">{created.title} is registered</p>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/pieces/${created.pieceId}/qr`}
            alt="QR tag"
            className="mx-auto mt-3 h-56 w-56 rounded-lg bg-white p-2"
          />

          <p className="mt-3 text-center text-xs text-stone-600">Secret claim code (goes inside the tag)</p>
          <p className="mt-1 text-center font-mono text-2xl font-semibold tracking-wider">
            {created.claimCode}
          </p>
          <button
            onClick={copyCode}
            className="mx-auto mt-2 block rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs"
          >
            {copied ? "Copied" : "Copy code"}
          </button>

          <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
            Save this code now. It is shown only once, because the server keeps just a scrambled
            version of it.
          </p>
        </div>

        <button
          onClick={() => onOpen(created.pieceId)}
          className="mt-4 w-full rounded-xl bg-stone-800 py-4 text-base font-medium text-white"
        >
          Start logging steps →
        </button>
        <button onClick={onBack} className="mt-3 block w-full text-center text-sm text-stone-600 underline">
          Back to my sarees
        </button>
      </div>
    );
  }

  return (
    <div>
      <button onClick={onBack} className="text-sm text-stone-600 underline">
        ← My sarees
      </button>
      <h2 className="mt-3 text-xl font-semibold">New saree</h2>

      <div className="mt-4 space-y-4 rounded-xl border border-stone-300 bg-white p-4">
        <label className="block text-sm">
          Type of saree
          <select
            value={weave}
            onChange={(e) => setWeave(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
          >
            <option value="">Select the weave…</option>
            {WEAVE_TYPES.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          Your own name or design code (optional)
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={40}
            placeholder="e.g. red bridal, order 14"
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
          />
        </label>

        <button
          onClick={register}
          disabled={busy || !weave}
          className="w-full rounded-lg bg-stone-800 py-3 text-white disabled:opacity-50"
        >
          {busy ? "Registering…" : "Register saree"}
        </button>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </div>
    </div>
  );
}