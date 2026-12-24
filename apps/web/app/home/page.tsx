"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchMe, setCachedMe, type Me } from "@/lib/me";
import { syncOutbox } from "@/lib/sync";
import SareeList from "./SareeList";
import NewSaree from "./NewSaree";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type View = { kind: "list" } | { kind: "new" } | { kind: "saree"; id: string };

function readView(): View {
  const h = window.location.hash.replace(/^#/, "");
  if (h === "new") return { kind: "new" };
  if (UUID_RE.test(h)) return { kind: "saree", id: h };
  return { kind: "list" };
}

export default function HomePage() {
  const [me, setMe] = useState<Me | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [view, setView] = useState<View>({ kind: "list" });
  const [online, setOnline] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    fetchMe().then((r) => {
      if (r.status === "anon") {
        window.location.href = "/login?next=/home";
        return;
      }
      setMe(r.me);
      setAuthChecked(true);
    });
  }, []);

  useEffect(() => {
    setView(readView());
    const onHash = () => setView(readView());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const runSync = useCallback(async () => {
    if (!me || !navigator.onLine) return;
    const s = await syncOutbox(me.id);
    if (s.synced || s.failed) setTick((t) => t + 1);
  }, [me]);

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

  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* offline: still clear the local identity */
    }
    setCachedMe(null);
    window.location.href = "/login";
  }

  const go = (hash: string) => {
    window.location.hash = hash;
  };

  if (!authChecked)
    return <main className="p-6 text-sm text-stone-500">Loading…</main>;
  if (!me) {
    return (
      <main className="mx-auto max-w-md p-6 text-sm text-stone-700">
        You are offline and not logged in on this phone. Connect to the internet
        once and log in.
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto max-w-md px-5 py-5">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-stone-500">
              Pramaan
            </p>
            <p className="text-lg font-semibold">{me.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                online
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {online ? "Online" : "Offline"}
            </span>
            <button
              onClick={logout}
              className="rounded-full border border-stone-300 px-3 py-1 text-xs text-stone-600"
            >
              Switch
            </button>
          </div>
        </header>

        <div className="mt-5">
          {view.kind === "list" ? (
            <SareeList
              me={me}
              tick={tick}
              onOpen={(id) => go(id)}
              onNew={() => go("new")}
            />
          ) : view.kind === "new" ? (
            <NewSaree onBack={() => go("list")} onOpen={(id) => go(id)} />
          ) : (
            <div>
              <button
                onClick={() => go("list")}
                className="text-sm text-stone-600 underline"
              >
                ← My sarees
              </button>
              <p className="mt-4 rounded-xl border border-dashed border-stone-300 p-4 text-sm text-stone-500">
                Saree screen: built in the next step.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
