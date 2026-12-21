import Link from "next/link";

const STEPS = [
  {
    n: 1,
    title: "Register the saree",
    text: "Creates its record, a QR tag and a secret claim code.",
    href: "/register",
    cta: "Register a saree",
  },
  {
    n: 2,
    title: "Log the making steps",
    text: "The weaver adds photos at each stage. Works with no network.",
    href: "/artisan",
    cta: "Log a step",
  },
  {
    n: 3,
    title: "Buyer scans the QR",
    text: "Sees the full history, checked again on every scan. Green or red.",
  },
  {
    n: 4,
    title: "Buyer claims with the code",
    text: "Works once. A second use warns that the tag may be copied.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <p className="text-xs uppercase tracking-widest text-stone-500">Hack Uttar Pradesh 2026 · ODOP</p>
        <h1 className="mt-1 text-3xl font-semibold">Pramaan</h1>
        <p className="mt-2 text-stone-700">
          A tamper-evident making history for Banaras silk sarees, so buyers can tell a hand-woven
          saree from a powerloom copy.
        </p>

        <ol className="mt-8 space-y-3">
          {STEPS.map((s) => (
            <li key={s.n} className="flex gap-4 rounded-xl border border-stone-300 bg-white p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-800 text-sm text-white">
                {s.n}
              </span>
              <div className="flex-1">
                <p className="font-medium">{s.title}</p>
                <p className="text-sm text-stone-600">{s.text}</p>
                {s.href ? (
                  <Link href={s.href} className="mt-2 inline-block text-sm text-stone-800 underline">
                    {s.cta} →
                  </Link>
                ) : (
                  <p className="mt-2 text-xs text-stone-500">Happens from the QR code on the tag</p>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="font-medium text-red-900">Can a forger fool it?</p>
          <p className="text-sm text-red-800">Watch a forged history get caught, live.</p>
          <Link href="/demo" className="mt-2 inline-block text-sm text-red-900 underline">
            Open the forgery demo →
          </Link>
        </div>
      </div>
    </main>
  );
}