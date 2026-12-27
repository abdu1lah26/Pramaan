"use client";

import { useState } from "react";
import { LangToggle, useLang } from "@/lib/lang";

function safeNext(): string {
  const n = new URLSearchParams(window.location.search).get("next") ?? "/home";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/home";
}

export default function LoginPage() {
  const { t } = useLang();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function login() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        let msg =
          res.status === 400
            ? t("err_login_format")
            : res.status === 429
            ? t("err_locked")
            : t("err_wrong_login");
        if (data.attemptsLeft !== undefined) msg += ` ${t("tries_left", { n: data.attemptsLeft })}`;
        setError(msg);
        setPin("");
        return;
      }
      window.location.href = safeNext();
    } catch {
      setError(t("err_network_login"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto max-w-md px-5 py-8">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-widest text-stone-500">Pramaan</p>
          <LangToggle />
        </div>
        <h1 className="mt-4 text-2xl font-semibold">{t("login_title")}</h1>
        <p className="mt-1 text-sm text-stone-600">{t("login_intro")}</p>

        <div className="mt-5 space-y-4 rounded-xl border border-stone-300 bg-white p-4">
          <label className="block text-sm">
            {t("mobile_label")}
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              inputMode="numeric"
              autoComplete="tel"
              placeholder={t("mobile_ph")}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3 text-lg tracking-wide"
            />
          </label>

          <label className="block text-sm">
            {t("pin_label")}
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              inputMode="numeric"
              type="password"
              autoComplete="off"
              placeholder="••••"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-3 text-center text-xl tracking-[0.5em]"
            />
          </label>

          <button
            onClick={login}
            disabled={busy || phone.length !== 10 || pin.length !== 4}
            className="w-full rounded-lg bg-stone-800 py-3 text-white disabled:opacity-50"
          >
            {busy ? t("checking") : t("login_btn")}
          </button>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
        </div>

        <details className="mt-6 rounded-xl border border-stone-300 bg-white p-4 text-sm">
          <summary className="cursor-pointer font-medium text-stone-700">{t("judges_logins")}</summary>
          <ul className="mt-3 space-y-1 text-stone-700">
            <li>Ramesh Yadav: 9000000001 · PIN 4821</li>
            <li>Shabnam Ansari: 9000000002 · PIN 7364</li>
            <li>Kailash Maurya: 9000000003 · PIN 2950</li>
          </ul>
          <p className="mt-3 text-xs text-stone-500">{t("demo_note")}</p>
        </details>
      </div>
    </main>
  );
}
