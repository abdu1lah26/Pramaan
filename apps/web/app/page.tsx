"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchMe, type Me } from "@/lib/me";

export default function Landing() {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetchMe().then((r) => setMe(r.me));
  }, []);

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto flex min-h-screen max-w-md flex-col px-5 py-10">
        <p className="text-xs uppercase tracking-widest text-stone-500">Hack Uttar Pradesh 2026 · ODOP</p>
        <h1 className="mt-1 text-4xl font-semibold">Pramaan</h1>
        <p className="mt-3 text-stone-700">
          A tamper-evident making history for Banaras silk sarees, so a buyer can tell a hand-woven
          saree from a powerloom copy.
        </p>

        <div className="mt-8 space-y-3">
          <Link
            href={me ? "/home" : "/login"}
            className="block rounded-2xl bg-stone-800 p-5 text-white"
          >
            <p className="text-lg font-semibold">I am a weaver</p>
            <p className="mt-1 text-sm text-stone-300">
              {me ? `Continue as ${me.name} →` : "Log in to register sarees and log making steps →"}
            </p>
          </Link>
        </div>

        <div className="mt-6 rounded-2xl border border-stone-300 bg-white p-5">
          <p className="text-lg font-semibold">Judges: see the buyer side</p>
          <p className="mt-1 text-sm text-stone-600">
            Buyers never open this site. They scan the QR on the tag with their own phone camera.
            Try it here: create a sample saree, then watch a forged history get caught.
          </p>
          <Link href="/demo" className="mt-3 inline-block text-sm text-stone-800 underline">
            Open the buyer view and forgery demo →
          </Link>
        </div>
      </div>
    </main>
  );
}