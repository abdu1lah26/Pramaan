"use client";

import { useEffect, useState } from "react";
import { listOutbox } from "@/lib/outbox";
import { kindName } from "@/lib/kinds";
import { displayTitle } from "@/lib/weaves";
import { useLang } from "@/lib/lang";
import type { Me } from "@/lib/me";

type PieceRow = {
  id: string;
  title: string;
  finished: boolean;
  steps: number;
  last_kind: string | null;
};

export default function SareeList({
  me,
  tick,
  onOpen,
  onNew,
}: {
  me: Me;
  tick: number;
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const { t, lang } = useLang();
  const [pieces, setPieces] = useState<PieceRow[] | null>(null);
  const [pending, setPending] = useState<Record<string, number>>({});
  const [offlineNote, setOfflineNote] = useState(false);

  useEffect(() => {
    const key = `pramaan:pieces:${me.id}`;
    (async () => {
      try {
        const res = await fetch("/api/pieces");
        if (res.status === 401) {
          window.location.href = "/login?next=/home";
          return;
        }
        const data = await res.json();
        setPieces(data.pieces);
        setOfflineNote(false);
        localStorage.setItem(key, JSON.stringify(data.pieces));
      } catch {
        const cached = localStorage.getItem(key);
        setPieces(cached ? JSON.parse(cached) : []);
        setOfflineNote(true);
      }
      const items = await listOutbox(me.id);
      const counts: Record<string, number> = {};
      for (const i of items) {
        if (i.status === "pending") counts[i.pieceId] = (counts[i.pieceId] ?? 0) + 1;
      }
      setPending(counts);
    })();
  }, [me.id, tick]);

  if (pieces === null) return <p className="text-sm text-stone-500">{t("loading")}</p>;

  const active = pieces.filter((p) => !p.finished);
  const finished = pieces.filter((p) => p.finished);

  return (
    <div>
      <button
        onClick={onNew}
        className="w-full rounded-2xl bg-stone-800 py-4 text-base font-medium text-white"
      >
        {t("new_saree_btn")}
      </button>

      {offlineNote ? <p className="mt-3 text-xs text-amber-700">{t("offline_list_note")}</p> : null}

      <h2 className="mt-6 text-sm font-semibold text-stone-600">{t("being_woven")}</h2>
      {active.length === 0 ? (
        <p className="mt-2 rounded-xl border border-dashed border-stone-300 p-4 text-sm text-stone-500">
          {t("no_sarees")}
        </p>
      ) : (
        <ul className="mt-2 space-y-3">
          {active.map((p) => (
            <li key={p.id}>
              <button
                onClick={() => onOpen(p.id)}
                className="w-full rounded-xl border border-stone-300 bg-white p-4 text-left"
              >
                <p className="font-medium">{displayTitle(lang, p.title)}</p>
                <p className="mt-1 text-sm text-stone-600">
                  {p.last_kind
                    ? t("last_step", { step: kindName(t, p.last_kind) })
                    : t("no_steps_yet")}{" "}
                  · {t("n_recorded", { n: p.steps })}
                </p>
                {pending[p.id] ? (
                  <p className="mt-1 text-xs text-amber-700">{t("n_waiting", { n: pending[p.id] })}</p>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}

      {finished.length > 0 ? (
        <>
          <h2 className="mt-6 text-sm font-semibold text-stone-600">{t("finished_h")}</h2>
          <ul className="mt-2 space-y-2">
            {finished.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => onOpen(p.id)}
                  className="w-full rounded-lg border border-stone-200 bg-stone-100 px-4 py-3 text-left text-sm text-stone-700"
                >
                  {t("title_steps", { title: displayTitle(lang, p.title), n: p.steps })}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
