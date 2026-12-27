"use client";

import { useState } from "react";
import { WEAVE_TYPES, displayTitle, weaveName } from "@/lib/weaves";
import { useLang } from "@/lib/lang";

type Created = { pieceId: string; title: string; claimCode: string };

export default function NewSaree({
  weaver,
  onBack,
  onOpen,
}: {
  weaver: { name: string; group: string | null };
  onBack: () => void;
  onOpen: (id: string) => void;
}) {
  const { t, lang } = useLang();
  const [weave, setWeave] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<Created | null>(null);
  const [copied, setCopied] = useState(false);

  async function register() {
    if (!navigator.onLine) {
      setError(t("err_offline_register"));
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
        setError(res.status === 400 ? t("err_choose_type") : t("err_register_generic"));
        return;
      }
      setCreated(data);
    } catch {
      setError(t("err_network_generic"));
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
    const host = typeof window !== "undefined" ? window.location.host : "";
    return (
      <div>
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4">
          <p className="font-semibold text-emerald-900">
            {t("is_registered", { title: displayTitle(lang, created.title) })}
          </p>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/pieces/${created.pieceId}/qr`}
            alt="QR tag"
            className="mx-auto mt-3 h-56 w-56 rounded-lg bg-white p-2"
          />

          <p className="mt-3 text-center text-xs text-stone-600">{t("secret_code_label")}</p>
          <p className="mt-1 text-center font-mono text-2xl font-semibold tracking-wider">
            {created.claimCode}
          </p>
          <button
            onClick={copyCode}
            className="mx-auto mt-2 block rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs"
          >
            {copied ? t("copied") : t("copy_code")}
          </button>

          <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
            {t("print_warning")}
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="mt-4 w-full rounded-xl border border-stone-800 bg-white py-4 text-base font-medium text-stone-900"
        >
          {t("print_btn")}
        </button>
        <button
          onClick={() => onOpen(created.pieceId)}
          className="mt-3 w-full rounded-xl bg-stone-800 py-4 text-base font-medium text-white"
        >
          {t("start_logging")}
        </button>
        <button onClick={onBack} className="mt-3 block w-full text-center text-sm text-stone-600 underline">
          {t("back_to_sarees")}
        </button>

        {/* Printed on paper only: always both languages */}
        <div className="print-area hidden print:block">
          <p className="text-xs">
            Pramaan · cut along the dashed lines · keep the two parts apart
            <br />
            प्रमाण · बिंदीदार रेखा पर काटें · दोनों हिस्से अलग रखें
          </p>
          <div className="mt-4 flex items-start gap-6">
            <div className="w-[70mm] border-2 border-dashed border-black p-3 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wide">
                Outer tag · hang on the saree
              </p>
              <p className="text-[10px] font-semibold">बाहरी टैग · साड़ी पर लगाएँ</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/pieces/${created.pieceId}/qr`}
                alt="QR"
                className="mx-auto mt-2 h-[50mm] w-[50mm]"
              />
              <p className="mt-2 text-sm font-semibold">{created.title}</p>
              <p className="text-sm font-semibold">{displayTitle("hi", created.title)}</p>
              <p className="text-xs">
                Woven by / बुनकर: {weaver.name}
                {weaver.group ? ` · ${weaver.group}` : ""}
              </p>
              <p className="mt-2 text-xs font-semibold">
                Scan with your phone camera / फ़ोन के कैमरे से स्कैन करें
              </p>
              <p className="text-[10px]">
                Real website / असली वेबसाइट: {host}. If the page shows another name, do not trust it.
                अगर पेज पर कोई और नाम दिखे तो भरोसा न करें।
              </p>
            </div>

            <div className="w-[70mm] border-2 border-dashed border-black p-3 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wide">
                Secret strip · keep inside, away from the QR
              </p>
              <p className="text-[10px] font-semibold">गुप्त पट्टी · अंदर रखें, QR से दूर</p>
              <p className="mt-4 font-mono text-xl font-bold tracking-wider">{created.claimCode}</p>
              <p className="mt-3 text-[10px]">
                After buying, open the QR page and enter this code. It works only once.
                <br />
                ख़रीदने के बाद QR वाला पेज खोलकर यह कोड डालें। यह सिर्फ़ एक बार चलता है।
              </p>
              <p className="mt-3 text-[10px] font-semibold">
                Never store or print this strip next to the QR.
                <br />
                इस पट्टी को कभी QR के पास न रखें या छापें।
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button onClick={onBack} className="text-sm text-stone-600 underline">
        {t("back_to_list")}
      </button>
      <h2 className="mt-3 text-xl font-semibold">{t("new_saree_title")}</h2>

      <div className="mt-4 space-y-4 rounded-xl border border-stone-300 bg-white p-4">
        <label className="block text-sm">
          {t("type_of_saree")}
          <select
            value={weave}
            onChange={(e) => setWeave(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
          >
            <option value="">{t("select_weave")}</option>
            {WEAVE_TYPES.map((w) => (
              <option key={w} value={w}>
                {weaveName(lang, w)}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          {t("own_name_label")}
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={40}
            placeholder={t("own_name_ph")}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3"
          />
        </label>

        <button
          onClick={register}
          disabled={busy || !weave}
          className="w-full rounded-lg bg-stone-800 py-3 text-white disabled:opacity-50"
        >
          {busy ? t("registering") : t("register_btn")}
        </button>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </div>
    </div>
  );
}
