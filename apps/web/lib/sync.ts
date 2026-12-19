import { listOutbox, updateOutboxItem } from "./outbox";

let running = false;

export interface SyncSummary {
  synced: number;
  failed: number;
  stoppedEarly: boolean;
}

export async function syncOutbox(): Promise<SyncSummary> {
  const summary: SyncSummary = { synced: 0, failed: 0, stoppedEarly: false };
  if (running) return summary;
  running = true;

  try {
    const pending = (await listOutbox()).filter((i) => i.status === "pending");

    for (const item of pending) {
      let res: Response;
      try {
        res = await fetch(`/api/pieces/${item.pieceId}/events`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventId: item.eventId,
            kind: item.kind,
            note: item.note,
            photoHash: item.photoHash,
            capturedAt: item.capturedAt,
          }),
        });
      } catch {
        summary.stoppedEarly = true; // no network: keep order, try again later
        break;
      }

      if (res.ok) {
        await updateOutboxItem(item.eventId, { status: "synced", error: undefined });
        summary.synced++;
        continue;
      }

      if (res.status >= 500 || res.status === 429 || res.status === 408) {
        summary.stoppedEarly = true; // server trouble: retry later
        break;
      }

      const data = await res.json().catch(() => ({}));
      await updateOutboxItem(item.eventId, {
        status: "failed",
        error: typeof data.error === "string" ? data.error : `HTTP ${res.status}`,
      });
      summary.failed++;
    }
  } finally {
    running = false;
  }
  return summary;
}