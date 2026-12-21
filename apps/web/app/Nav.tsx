"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchMe, setCachedMe, type Me } from "@/lib/me";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/register", label: "1 · Register" },
  { href: "/artisan", label: "2 · Log steps" },
  { href: "/demo", label: "Forgery demo" },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetchMe().then((result) => setMe(result.me));
  }, [pathname]);

  if (pathname.startsWith("/p/")) return null;

  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear the local identity even when offline; the server cookie may remain.
    }
    setCachedMe(null);
    router.replace("/login");
  }

  return (
    <nav className="sticky top-0 z-10 border-b border-stone-200 bg-stone-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center gap-1 overflow-x-auto px-3 py-2 text-sm">
        <span className="mr-2 font-semibold text-stone-800">Pramaan</span>
        {LINKS.map((l) => {
          const active = pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`whitespace-nowrap rounded-full px-3 py-1 ${
                active ? "bg-stone-800 text-white" : "text-stone-600 hover:bg-stone-200"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
        <span className="ml-auto flex items-center gap-2 whitespace-nowrap pl-3">
          {me ? (
            <>
              <span className="text-stone-700">{me.name}</span>
              <button
                onClick={logout}
                className="rounded-full border border-stone-300 px-3 py-1 text-stone-600"
              >
                Switch
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-stone-800 px-3 py-1 text-white"
            >
              Log in
            </Link>
          )}
        </span>
      </div>
    </nav>
  );
}