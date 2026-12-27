"use client";

import { useState } from "react";
import { useLang } from "@/lib/lang";

type Result = { outcome?: string; error?: string } | null;

export default function ClaimForm({ pieceId }: { pieceId: string }) {
  const { t } = useLang();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [netError, setNetError] = useState(false);

  async function submit() {
    setBusy(true);
    setNetError(false);
    try {
      const res = await fetch(`/api/pieces/${pieceId}/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      setResult(await res.json());
    } catch {
      setNetError(true);
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  const message = netError
    ? t("err_network_generic")
    : result?.outcome === "first_claim"
      ? t("claim_first")
      : result?.outcome === "already_claimed"
        ? t("claim_already")
        : result?.outcome === "wrong_code"
          ? t("claim_wrong")
          : result?.outcome === "locked"
            ? t("claim_locked")
            : result?.error
              ? t("err_register_generic")
              : null;

  const tone =
    result?.outcome === "first_claim"
      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
      : "border-red-300 bg-red-50 text-red-900";

  return (
    <div className="mt-6 rounded-xl border border-stone-300 bg-white p-4">
      <p className="font-medium">{t("claim_title")}</p>
      <p className="mt-1 text-xs text-stone-500">{t("claim_hint")}</p>
      <div className="mt-3 flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="XXXXX-XXXXX"
          className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm uppercase"
        />
        <button
          onClick={submit}
          disabled={busy || !code.trim()}
          className="rounded-lg bg-stone-800 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {busy ? "…" : t("claim_btn")}
        </button>
      </div>
      {message ? <p className={`mt-3 rounded-lg border p-3 text-sm ${tone}`}>{message}</p> : null}
    </div>
  );
}
