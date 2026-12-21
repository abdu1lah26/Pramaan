"use client";

import { useCallback, useEffect, useState } from "react";
import { addToOutbox, listOutbox, type OutboxItem } from "@/lib/outbox";
import { syncOutbox } from "@/lib/sync";
import { compressImage } from "@/lib/image";

type PieceLite = { id: string; title: string; finished?: boolean };

const KINDS = [
  { value: "warp_set", label: "Warp threads set" },
  { value: "weaving_started", label: "Weaving started" },
  { value: "weaving_half", label: "Weaving 50% complete" },
  { value: "zari_work", label: "Zari work" },
  { value: "finished", label: "Weaving finished" },
];

async function sha256Hex(file: Blob): Promise<string> {
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function ArtisanPage() {
  const [pieces, setPieces] = useState<PieceLite[]>([]);
  const [pieceId, setPieceId] = useState("");
  const [kind, setKind] = useState(KINDS[0].value);
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [outbox, setOutbox] = useState<OutboxItem[]>([]);
  const [online, setOnline] = useState(true);
  const [busy, setBusy] = useState(false);

  const refreshOutbox = useCallback(async () => {
    setOutbox((await listOutbox()).reverse());
  }, []);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("piece");
    if (fromUrl) setPieceId(fromUrl);
  }, []);

  const runSync = useCallback(async () => {
    if (!navigator.onLine) return;
    await syncOutbox();
    await refreshOutbox();
  }, [refreshOutbox]);

  // load pieces (fall back to the last cached list when offline)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/pieces");
        const data = await res.json();
        setPieces(data.pieces);
        localStorage.setItem("pramaan:pieces", JSON.stringify(data.pieces));
      } catch {
        const cached = localStorage.getItem("pramaan:pieces");
        if (cached) setPieces(JSON.parse(cached));
      }
    })();
    refreshOutbox();
  }, [refreshOutbox]);

  // online / offline indicator + automatic sync
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => {
      setOnline(true);
      runSync();
    };
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    runSync();
    const timer = setInterval(runSync, 15000);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      clearInterval(timer);
    };
  }, [runSync]);

  async function save() {
    if (!pieceId) return;
    setBusy(true);
    try {
      let photoBlob: Blob | undefined;
      let photoHash = "";
      if (photo) {
        photoBlob = await compressImage(photo);
        photoHash = await sha256Hex(photoBlob);
      }
      await addToOutbox({ pieceId, kind, note: note.trim(), photoHash, photo: photoBlob });
      setNote("");
      setPhoto(null);
      await refreshOutbox();
      runSync();
    } finally {
      setBusy(false);
    }
  }

  const pending = outbox.filter((o) => o.status === "pending").length;
  const titleOf = (id: string) => pieces.find((p) => p.id === id)?.title ?? id.slice(0, 8);

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto max-w-md px-5 py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Artisan · Log a step</h1>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              online ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
            }`}
          >
            {online ? "Online" : "Offline"}
          </span>
        </div>

        <div className="mt-5 space-y-4 rounded-xl border border-stone-300 bg-white p-4">
          <label className="block text-sm">
            Saree
            <select
              value={pieceId}
              onChange={(e) => setPieceId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
            >
              <option value="">Select a saree you are weaving…</option>
              {pieces
                .filter((p) => !p.finished || p.id === pieceId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                    {p.finished ? " (finished)" : ""}
                  </option>
                ))}
            </select>
          </label>

          <label className="block text-sm">
            Step
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
            >
              {KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            Photo
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              className="mt-1 block w-full text-sm"
            />
          </label>

          <label className="block text-sm">
            Note (optional)
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
            />
          </label>

          <button
            onClick={save}
            disabled={busy || !pieceId}
            className="w-full rounded-lg bg-stone-800 py-3 text-white disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save step"}
          </button>
          {pieceId ? (
            <a
              href={`/p/${pieceId}`}
              className="block pt-1 text-center text-sm text-stone-600 underline"
            >
              See what the buyer sees →
            </a>
          ) : null}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-600">
            Saved on this phone · {pending} waiting to sync
          </h2>
          <button
            onClick={runSync}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs"
          >
            Sync now
          </button>
        </div>
        <ul className="mt-2 space-y-2">
          {outbox.map((o) => (
            <li key={o.eventId} className="rounded-lg border border-stone-200 bg-white p-3 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">{titleOf(o.pieceId)}</span>
                <span
                  className={
                    o.status === "pending"
                      ? "text-amber-700"
                      : o.status === "synced"
                      ? "text-emerald-700"
                      : "text-red-700"
                  }
                >
                  {o.status}
                </span>
              </div>
              <p className="text-stone-600">{KINDS.find((k) => k.value === o.kind)?.label ?? o.kind}</p>
              {o.note ? <p className="text-stone-500">{o.note}</p> : null}
              {o.error ? <p className="text-xs text-red-600">{o.error}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}