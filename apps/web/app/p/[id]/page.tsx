import { notFound } from "next/navigation";
import { pool } from "@/lib/db";
import { getKeys } from "@/lib/keys";
import { recordScan, recentScans } from "@/lib/scans";
import { getSessionArtisanId } from "@/lib/session";
import { getLang } from "@/lib/lang-server";
import { translate, type Key } from "@/lib/i18n";
import { kindName } from "@/lib/kinds";
import { displayTitle } from "@/lib/weaves";
import { LangToggle } from "@/lib/lang";
import {
  verifyChain,
  verifySignature,
  assessScans,
  CLONE_CITY_THRESHOLD,
} from "../../../../../packages/core/src";
import type { StoredEvent } from "../../../../../packages/core/src";
import ClaimForm from "./ClaimForm";

export const instant = false;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function PiecePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const lang = await getLang();
  const t = (key: Key, vars?: Record<string, string | number>) => translate(lang, key, vars);

  const pieceRes = await pool.query(
    `SELECT p.title, p.claimed_at, p.repeat_claims, p.artisan_id, a.name AS artisan, a.group_name
     FROM pieces p JOIN artisans a ON a.id = p.artisan_id
     WHERE p.id = $1`,
    [id]
  );
  if (pieceRes.rowCount === 0) notFound();
  const piece = pieceRes.rows[0];

  let scanInfo = { scans: 0, sessions: 0, cities: [] as string[], flagged: false };
  try {
    const viewer = await getSessionArtisanId();
    if (viewer !== piece.artisan_id) await recordScan(id);
    scanInfo = assessScans(await recentScans(id), Boolean(piece.claimed_at));
  } catch {
    /* scan log unavailable: the page still works */
  }

  const { rows } = await pool.query(
    `SELECT piece_id, seq, kind, note, photo_hash, captured_at, prev_hash, hash, signature
     FROM events WHERE piece_id = $1 ORDER BY seq ASC`,
    [id]
  );

  const events: StoredEvent[] = rows.map((r) => ({
    pieceId: r.piece_id,
    seq: r.seq,
    kind: r.kind,
    note: r.note ?? "",
    photoHash: r.photo_hash ?? "",
    capturedAt: new Date(r.captured_at).toISOString(),
    prevHash: r.prev_hash,
    hash: r.hash,
  }));

  const chain = verifyChain(events);
  const { publicKeyPem } = getKeys();
  const badSig = rows.find((r) => !verifySignature(publicKeyPem, r.hash, r.signature));
  const verified = chain.ok && !badSig;

  const latestMacro = (kind: string) =>
    [...rows].reverse().find((r) => r.kind === kind && r.photo_hash);
  const macroEdge = latestMacro("macro_edge");
  const macroTag = latestMacro("macro_tag");

  const when = (iso: string) =>
    new Date(iso).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <main className="min-h-screen bg-stone-50 text-neutral-900">
      <div className="mx-auto max-w-md px-5 py-8">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-widest text-stone-500">{t("buyer_brand")}</p>
          <LangToggle />
        </div>
        <h1 className="mt-2 text-2xl font-semibold">{displayTitle(lang, piece.title)}</h1>
        <p className="mt-1 text-sm text-stone-600">
          {t("woven_by", { name: piece.artisan })}
          {piece.group_name ? ` · ${piece.group_name}` : ""}
        </p>

        <div
          className={`mt-5 rounded-xl border p-4 ${
            verified
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : "border-red-300 bg-red-50 text-red-900"
          }`}
        >
          <p className="font-semibold">
            {verified ? t("verified_title") : t("not_verified_title")}
          </p>
          <p className="mt-1 text-sm">
            {verified
              ? t("verified_text", { n: events.length })
              : chain.ok
                ? t("bad_signature", { n: badSig?.seq ?? 0 })
                : t("chain_broken", { n: chain.brokenAt })}
          </p>
        </div>

        {scanInfo.flagged ? (
          <div className="mt-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
            <p className="font-semibold">{t("clone_title")}</p>
            <p className="mt-1">
              {scanInfo.cities.length >= CLONE_CITY_THRESHOLD
                ? t("clone_cities", { n: scanInfo.cities.length, cities: scanInfo.cities.join(", ") })
                : t("clone_devices", { n: scanInfo.sessions })}{" "}
              {t("clone_advice")}
            </p>
          </div>
        ) : null}
        {scanInfo.scans > 0 ? (
          <p className="mt-3 text-xs text-stone-500">
            {t("scanned_line", { n: scanInfo.scans, d: scanInfo.sessions })}
          </p>
        ) : null}

        {macroEdge && macroTag ? (
          <div className="mt-4 rounded-xl border border-stone-300 bg-white p-4">
            <p className="font-semibold">{t("match_title")}</p>
            <p className="mt-1 text-sm text-stone-600">{t("match_text")}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                { row: macroEdge, caption: t("match_edge") },
                { row: macroTag, caption: t("match_tag") },
              ].map(({ row, caption }) => (
                <figure key={row.seq}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/photos/${row.photo_hash}`}
                    alt={caption}
                    className="aspect-square w-full rounded-lg border border-stone-200 object-cover"
                  />
                  <figcaption className="mt-1 text-xs text-stone-600">{caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        ) : null}

        <p className="mt-4 text-sm">{piece.claimed_at ? t("claimed_yes") : t("claimed_no")}</p>

        {piece.repeat_claims > 0 ? (
          <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            {t("repeat_warning", { n: piece.repeat_claims })}
          </p>
        ) : null}

        <ClaimForm pieceId={id} />

        <ol className="mt-6 space-y-4 border-l-2 border-stone-300 pl-5">
          {rows.map((r) => (
            <li key={r.seq} className="relative">
              <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-stone-700" />
              <p className="font-medium">{kindName(t, r.kind)}</p>
              {r.note ? <p className="text-sm text-stone-700">{r.note}</p> : null}
              {r.photo_hash ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/photos/${r.photo_hash}`}
                  alt={kindName(t, r.kind)}
                  loading="lazy"
                  className="mt-2 w-full rounded-lg border border-stone-200"
                />
              ) : null}
              <p className="text-xs text-stone-500">{when(r.captured_at)}</p>
              <p className="font-mono text-[11px] text-stone-400">
                #{r.seq} · {String(r.hash).slice(0, 16)}…
              </p>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
