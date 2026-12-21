export type Me = { id: string; name: string; group_name: string | null };

const KEY = "pramaan:me";

export function getCachedMe(): Me | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Me) : null;
  } catch {
    return null;
  }
}

export function setCachedMe(me: Me | null) {
  try {
    if (me) localStorage.setItem(KEY, JSON.stringify(me));
    else localStorage.removeItem(KEY);
  } catch {
    // Offline identity caching is best effort when storage is unavailable.
  }
}

export type FetchMeResult = {
  status: "ok" | "offline" | "anon";
  me: Me | null;
};

export async function fetchMe(): Promise<FetchMeResult> {
  try {
    const res = await fetch("/api/auth/me");
    if (res.status === 401) {
      setCachedMe(null);
      return { status: "anon", me: null };
    }
    const data = await res.json();
    setCachedMe(data.artisan);
    return { status: "ok", me: data.artisan };
  } catch {
    return { status: "offline", me: getCachedMe() };
  }
}
