"use client";

import { useCallback, useEffect, useState } from "react";
import { addToOutbox, listOutbox, type OutboxItem } from "@/lib/outbox";
import { compressImage } from "@/lib/image";
import { KINDS, PHOTO_REQUIRED, kindName, kindHint } from "@/lib/kinds";
import { displayTitle } from "@/lib/weaves";
import { useLang } from "@/lib/lang";
import type { Me } from "@/lib/me";

type ServerEvent = {
  seq: number;
  kind: string;
  note: string | null;
  photo_hash: string | null;
  captured_at: string;
};
type Detail = {
  piece: { id: string; title: string; finished: boolean };
  events: ServerEvent[];
};

async function sha256Hex(file: Blob): Promise<string> {
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function nextKind(last: string | null): string {
  const order = KINDS.map((k) => k.value);
  if (!last || last === "piece_registered") return order[0];
  const i = order.indexOf(last);
  return order[Math.min(i + 1, order.length - 1)] ?? order[0];
}

export default function SareeDetail({
  me,
  pieceId,
  tick,
  onBack,
  onChanged,
}: {
  me: Me;
  pieceId: string;
  tick: number;
  onBack: () => void;
  onChanged: () => void;
}) {
  const { t, lang } = useLang();
  const detailKey = `pramaan:detail:${pieceId}`;
  const draftKey = `pramaan:draft:${pieceId}`;

  const [detail, setDetail] = useState<Detail | null>(null);
  const [missing, setMissing] = useState(false);
  const [pending, setPending] = useState<OutboxItem[]>([]);
  const [kind, setKind] = useState("");
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fmt = (iso: string) =>
    new Date(iso).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

  const refreshPending = useCallback(async () => {
    const all = await listOutbox(me.id);
    setPending(all.filter((i) => i.pieceId === pieceId && i.status !== "synced"));
  }, [me.id, pieceId]);

  // restore a half-typed draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const d = JSON.parse(raw);
        setKind(typeof d.kind === "string" ? d.kind : "");
        setNote(typeof d.note === "string" ? d.note : "");
      }
    } catch {
      /* ignore */
    }
  }, [draftKey]);

  function saveDraft(nextKindValue: string, nextNote: string) {
    try {
      localStorage.setItem(draftKey, JSON.stringify({ kind: nextKindValue, note: nextNote }));
    } catch {
      /* ignore */
    }
  }

  // load history (cached copy when offline)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/pieces/${pieceId}/history`);
        if (res.status === 401) {
          window.location.href = "/login?next=/home";
          return;
        }
        if (res.status === 403 || res.status === 404 || res.status === 400) {
          setMissing(true);
          return;
        }
        const data: Detail = await res.json();
        setDetail(data);
        localStorage.setItem(detailKey, JSON.stringify(data));
      } catch {
        const cached = localStorage.getItem(detailKey);
        if (cached) setDetail(JSON.parse(cached));
      }
      await refreshPending();
    })();
  }, [pieceId, detailKey, tick, refreshPending]);

  async function save() {
    const useKind = kind || suggested;
    if (!useKind) return;
    if (PHOTO_REQUIRED.includes(useKind) && !photo) {
      setError(t("err_need_photo"));
      return;
    }
    setBusy(true);
    setError("");
    try {
      let photoBlob: Blob | undefined;
      let photoHash = "";
      if (photo) {
        photoBlob = await compressImage(photo);
        photoHash = await sha256Hex(photoBlob);
      }
      await addToOutbox({
        pieceId,
        kind: useKind,
        note: note.trim(),
        photoHash,
        photo: photoBlob,
        artisanId: me.id,
      });
      setNote("");
      setKind("");
      setPhoto(null);
      setFileKey((k) => k + 1);
      localStorage.removeItem(draftKey);
      await refreshPending();
      onChanged();
    } catch {
      setError(t("err_save_failed"));
    } finally {
      setBusy(false);
    }
  }

  if (missing) {
    return (
      <div>
        <button onClick={onBack} className="text-sm text-stone-600 underline">
          {t("back_to_list")}
        </button>
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {t("not_in_list")}
        </p>
      </div>
    );
  }
  if (!detail) return <p className="text-sm text-stone-500">{t("loading")}</p>;

  const serverLast = detail.events.length ? detail.events[detail.events.length - 1].kind : null;
  const pendingLast = pending.length ? pending[pending.length - 1].kind : null;
  const suggested = nextKind(pendingLast ?? serverLast);
  const finished = detail.piece.finished || pending.some((p) => p.kind === "finished");
  const currentKind = kind || suggested;

  const haveKinds = new Set([
    ...detail.events.filter((e) => e.photo_hash).map((e) => e.kind),
    ...pending.filter((p) => p.photoHash).map((p) => p.kind),
  ]);
  const macrosDone = haveKinds.has("macro_edge") && haveKinds.has("macro_tag");
  const blockedFinish = currentKind === "finished" && !macrosDone;
  const needsPhoto = PHOTO_REQUIRED.includes(currentKind);
  const hint = kindHint(t, currentKind);

  return (
    <div>
      <button onClick={onBack} className="text-sm text-stone-600 underline">
        {t("back_to_list")}
      </button>

      <h2 className="mt-3 text-xl font-semibold">{displayTitle(lang, detail.piece.title)}</h2>
      <p className="mt-1 text-sm text-stone-600">
        {finished ? t("weaving_finished_status") : t("steps_recorded", { n: detail.events.length })}
        {pending.length ? t("waiting_suffix", { n: pending.length }) : ""}
      </p>

      <div className="mt-3 flex flex-wrap gap-3 text-sm">
        <a href={`/p/${pieceId}`} className="text-stone-700 underline">
          {t("buyer_view_link")}
        </a>
        <a href={`/api/pieces/${pieceId}/qr`} target="_blank" rel="noreferrer" className="text-stone-700 underline">
          {t("show_qr_link")}
        </a>
      </div>

      {!finished ? (
        <div className="mt-5 space-y-4 rounded-xl border border-stone-300 bg-white p-4">
          <p className="font-medium">{t("log_next_step")}</p>

          <label className="block text-sm">
            {t("step_label")}
            <select
              value={currentKind}
              onChange={(e) => {
                setKind(e.target.value);
                saveDraft(e.target.value, note);
              }}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
            >
              {KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {kindName(t, k.value)}
                  {k.value === suggested ? ` ${t("next_marker")}` : ""}
                </option>
              ))}
            </select>
          </label>
          {hint ? <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">{hint}</p> : null}
          {blockedFinish ? (
            <p className="rounded-lg bg-red-50 p-3 text-xs text-red-800">{t("blocked_finish")}</p>
          ) : null}

          <label className="block text-sm">
            {t("photo_label")}
            <input
              key={fileKey}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              className="mt-1 block w-full text-sm"
            />
          </label>

          <label className="block text-sm">
            {t("note_label")}
            <input
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                saveDraft(kind, e.target.value);
              }}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
            />
          </label>

          <button
            onClick={save}
            disabled={busy || blockedFinish || (needsPhoto && !photo)}
            className="w-full rounded-lg bg-stone-800 py-3 text-white disabled:opacity-50"
          >
            {busy ? t("saving") : t("save_step")}
          </button>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
        </div>
      ) : (
        <p className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
          {t("finished_box")}
        </p>
      )}

      <h3 className="mt-6 text-sm font-semibold text-stone-600">{t("history_h")}</h3>
      <ol className="mt-2 space-y-3 border-l-2 border-stone-300 pl-4">
        {detail.events.map((e) => (
          <li key={e.seq}>
            <p className="text-sm font-medium">{kindName(t, e.kind)}</p>
            {e.note ? <p className="text-sm text-stone-600">{e.note}</p> : null}
            {e.photo_hash ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/photos/${e.photo_hash}`}
                alt={kindName(t, e.kind)}
                loading="lazy"
                className="mt-1 w-full rounded-lg border border-stone-200"
              />
            ) : null}
            <p className="text-xs text-stone-500">{fmt(e.captured_at)}</p>
          </li>
        ))}
        {pending.map((p) => (
          <li key={p.eventId}>
            <p className="text-sm font-medium">{kindName(t, p.kind)}</p>
            {p.note ? <p className="text-sm text-stone-600">{p.note}</p> : null}
            {p.photoHash ? <p className="text-xs text-stone-500">{t("photo_on_phone")}</p> : null}
            <p className={`text-xs ${p.status === "failed" ? "text-red-700" : "text-amber-700"}`}>
              {p.status === "failed" ? t("failed_prefix", { msg: p.error ?? "" }) : t("waiting_to_sync")}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
