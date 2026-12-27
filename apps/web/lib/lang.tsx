"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LANG_COOKIE, normalizeLang, translate, type Key, type Lang } from "./i18n";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
};

const LangContext = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  t: (key, vars) => translate("en", key, vars),
});

export function LangProvider({ initial, children }: { initial: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);
  const router = useRouter();

  // the cookie wins when a cached page was rendered in the other language
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const m = document.cookie.match(new RegExp(`(?:^|; )${LANG_COOKIE}=([^;]*)`));
      if (m) {
        const nextLang = normalizeLang(decodeURIComponent(m[1]));
        document.documentElement.lang = nextLang;
        setLangState(nextLang);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  const setLang = useCallback((l: Lang) => {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = l;
    setLangState(l);
    router.refresh();
  }, [router]);

  const t = useCallback(
    (key: Key, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang]
  );

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function LangToggle() {
  const { lang, setLang } = useLang();
  const base = "px-3 py-1 text-xs";
  return (
    <div className="inline-flex overflow-hidden rounded-full border border-stone-300 bg-white">
      <button
        onClick={() => setLang("en")}
        className={`${base} ${lang === "en" ? "bg-stone-800 text-white" : "text-stone-600"}`}
      >
        English
      </button>
      <button
        onClick={() => setLang("hi")}
        className={`${base} ${lang === "hi" ? "bg-stone-800 text-white" : "text-stone-600"}`}
      >
        हिन्दी
      </button>
    </div>
  );
}
