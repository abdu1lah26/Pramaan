import { openDB, type DBSchema, type IDBPDatabase } from "idb";

export type OutboxStatus = "pending" | "synced" | "failed";

export interface OutboxItem {
  eventId: string;
  pieceId: string;
  kind: string;
  note: string;
  photoHash: string;
  photo?: Blob;
  photoUploaded?: boolean;
  artisanId?: string;
  capturedAt: string;
  createdAt: number;
  status: OutboxStatus;
  error?: string;
}

interface PramaanDB extends DBSchema {
  outbox: {
    key: string;
    value: OutboxItem;
    indexes: { "by-created": number };
  };
}

let dbPromise: Promise<IDBPDatabase<PramaanDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<PramaanDB>("pramaan", 1, {
      upgrade(db) {
        const store = db.createObjectStore("outbox", { keyPath: "eventId" });
        store.createIndex("by-created", "createdAt");
      },
    });
  }
  return dbPromise;
}

export async function addToOutbox(
  input: Pick<
    OutboxItem,
    "pieceId" | "kind" | "note" | "photoHash" | "photo" | "artisanId"
  >
): Promise<OutboxItem> {
  const item: OutboxItem = {
    ...input,
    eventId: crypto.randomUUID(),
    capturedAt: new Date().toISOString(),
    createdAt: Date.now(),
    status: "pending",
  };
  const db = await getDb();
  await db.put("outbox", item);
  return item;
}

export async function listOutbox(artisanId?: string): Promise<OutboxItem[]> {
  const db = await getDb();
  const all = await db.getAllFromIndex("outbox", "by-created");
  return artisanId ? all.filter((item) => item.artisanId === artisanId) : all;
}

export async function updateOutboxItem(
  eventId: string,
  patch: Partial<Pick<OutboxItem, "status" | "error" | "photoUploaded" | "photo">>
) {
  const db = await getDb();
  const item = await db.get("outbox", eventId);
  if (!item) return;
  await db.put("outbox", { ...item, ...patch });
}