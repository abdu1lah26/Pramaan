"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchMe, type Me } from "@/lib/me";
import { LangToggle, useLang } from "@/lib/lang";

export default function Landing() {
  const { t } = useLang();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetchMe().then((r) => setMe(r.me));
  }, []);

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto flex min-h-screen max-w-md flex-col px-5 py-8">
        <div className="flex justify-end">
          <LangToggle />
        </div>

        <p className="mt-4 text-xs uppercase tracking-widest text-stone-500">{t("land_event")}</p>
        <h1 className="mt-1 text-4xl font-semibold">Pramaan</h1>
        <p className="mt-3 text-stone-700">{t("land_intro")}</p>

        <div className="mt-8">
          <Link href={me ? "/home" : "/login"} className="block rounded-2xl bg-stone-800 p-5 text-white">
            <p className="text-lg font-semibold">{t("weaver_card_title")}</p>
            <p className="mt-1 text-sm text-stone-300">
              {me ? t("weaver_card_continue", { name: me.name }) : t("weaver_card_login")}
            </p>
          </Link>
        </div>

        <div className="mt-6 rounded-2xl border border-stone-300 bg-white p-5">
          <p className="text-lg font-semibold">{t("judge_title")}</p>
          <p className="mt-1 text-sm text-stone-600">{t("judge_text")}</p>
          <Link href="/demo" className="mt-3 inline-block text-sm text-stone-800 underline">
            {t("judge_link")}
          </Link>
        </div>
      </div>
    </main>
  );
}
