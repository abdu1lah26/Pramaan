"use client";

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { addToOutbox, listOutbox, type OutboxItem } from "@/lib/outbox";
import { syncOutbox } from "@/lib/sync";
import { compressImage } from "@/lib/image";
import { fetchMe, type Me } from "@/lib/me";

type PieceLite = { id: string; title: string; finished?: boolean };

const KINDS = [
  { value: "warp_set", label: "Warp threads set" },
  { value: "weaving_started", label: "Weaving started" },
  { value: "weaving_half", label: "Weaving 50% complete" },
  { value: "zari_work", label: "Zari work" },
  { value: "finished", label: "Weaving finished" },
];

function subscribeOnline(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

function getOnline() {
  return navigator.onLine;
}

function subscribePieceQuery(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function getPieceQuery() {
  return new URLSearchParams(window.location.search).get("piece") ?? "";
}

async function sha256Hex(file: Blob): Promise<string> {
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function ArtisanPage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [piecesState, setPiecesState] = useState<{
    artisanId: string;
    items: PieceLite[];
  }>({ artisanId: "", items: [] });
  const urlPieceId = useSyncExternalStore(
    subscribePieceQuery,
    getPieceQuery,
    () => "",
  );
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const pieceId = selectedPieceId ?? urlPieceId;
  const [kind, setKind] = useState(KINDS[0].value);
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [outboxState, setOutboxState] = useState<{
    artisanId: string;
    items: OutboxItem[];
  }>({ artisanId: "", items: [] });
  const pieces =
    me && piecesState.artisanId === me.id ? piecesState.items : [];
  const outbox =
    me && outboxState.artisanId === me.id ? outboxState.items : [];
  const online = useSyncExternalStore(subscribeOnline, getOnline, () => true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchMe().then((result) => {
      if (result.status === "anon") {
        router.replace("/login?next=/artisan");
        return;
      }
      setMe(result.me);
      setAuthChecked(true);
    });
  }, [router]);

  const refreshOutbox = useCallback(async () => {
    if (!me) return;
    setOutboxState({
      artisanId: me.id,
      items: (await listOutbox(me.id)).reverse(),
    });
  }, [me]);

  const runSync = useCallback(async () => {
    if (!me || !navigator.onLine) return;
    await syncOutbox(me.id);
    await refreshOutbox();
  }, [me, refreshOutbox]);

  useEffect(() => {
    if (!me) return;
    const key = `pramaan:pieces:${me.id}`;
    void (async () => {
      try {
        const res = await fetch("/api/pieces");
        if (res.status === 401) {
          router.replace("/login?next=/artisan");
          return;
        }
        const data = await res.json();
        setPiecesState({ artisanId: me.id, items: data.pieces });
        localStorage.setItem(key, JSON.stringify(data.pieces));
      } catch {
        const cached = localStorage.getItem(key);
        if (cached) {
          setPiecesState({ artisanId: me.id, items: JSON.parse(cached) });
        }
      }
    })();
    void listOutbox(me.id).then((items) =>
      setOutboxState({ artisanId: me.id, items: items.reverse() }),
    );
  }, [me, router]);

  useEffect(() => {
    const on = () => {
      runSync();
    };
    window.addEventListener("online", on);
    const timer = setInterval(runSync, 15000);
    return () => {
      window.removeEventListener("online", on);
      clearInterval(timer);
    };
  }, [runSync]);

  async function save() {
    if (!pieceId || !me) return;
    setBusy(true);
    try {
      let photoBlob: Blob | undefined;
      let photoHash = "";
      if (photo) {
        photoBlob = await compressImage(photo);
        photoHash = await sha256Hex(photoBlob);
      }
      await addToOutbox({
        pieceId,
        kind,
        note: note.trim(),
        photoHash,
        photo: photoBlob,
        artisanId: me.id,
      });
      setNote("");
      setPhoto(null);
      await refreshOutbox();
      runSync();
    } finally {
      setBusy(false);
    }
  }

  if (!authChecked) {
    return <main className="p-6 text-sm text-stone-500">Loading…</main>;
  }
  if (!me) {
    return (
      <main className="mx-auto max-w-md p-6 text-sm text-stone-700">
        You are offline and not logged in on this phone. Connect to the internet once and log in.
      </main>
    );
  }

  const pending = outbox.filter((item) => item.status === "pending").length;
  const titleOf = (id: string) =>
    pieces.find((piece) => piece.id === id)?.title ?? id.slice(0, 8);

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto max-w-md px-5 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Log a step</h1>
            <p className="text-sm text-stone-600">{me.name}</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              online
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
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
              onChange={(event) => setSelectedPieceId(event.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
            >
              <option value="">Select a saree you are weaving…</option>
              {pieces
                .filter((piece) => !piece.finished || piece.id === pieceId)
                .map((piece) => (
                  <option key={piece.id} value={piece.id}>
                    {piece.title}
                    {piece.finished ? " (finished)" : ""}
                  </option>
                ))}
            </select>
          </label>

          {pieces.length === 0 ? (
            <a href="/register" className="block text-sm text-stone-700 underline">
              You have no sarees yet. Register one →
            </a>
          ) : null}

          <label className="block text-sm">
            Step
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
            >
              {KINDS.map((step) => (
                <option key={step.value} value={step.value}>
                  {step.label}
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
              onChange={(event) =>
                setPhoto(event.target.files?.[0] ?? null)
              }
              className="mt-1 block w-full text-sm"
            />
          </label>

          <label className="block text-sm">
            Note (optional)
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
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
          {outbox.map((item) => (
            <li
              key={item.eventId}
              className="rounded-lg border border-stone-200 bg-white p-3 text-sm"
            >
              <div className="flex justify-between">
                <span className="font-medium">{titleOf(item.pieceId)}</span>
                <span
                  className={
                    item.status === "pending"
                      ? "text-amber-700"
                      : item.status === "synced"
                        ? "text-emerald-700"
                        : "text-red-700"
                  }
                >
                  {item.status}
                </span>
              </div>
              <p className="text-stone-600">
                {KINDS.find((step) => step.value === item.kind)?.label ??
                  item.kind}
              </p>
              {item.note ? <p className="text-stone-500">{item.note}</p> : null}
              {item.error ? (
                <p className="text-xs text-red-600">{item.error}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
