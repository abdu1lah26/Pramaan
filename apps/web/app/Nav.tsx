"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/register", label: "1 · Register" },
  { href: "/artisan", label: "2 · Log steps" },
  { href: "/demo", label: "Forgery demo" },
];

export default function Nav() {
  const pathname = usePathname();
  if (pathname.startsWith("/p/")) return null;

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
      </div>
    </nav>
  );
}