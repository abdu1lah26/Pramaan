export interface ScanLite {
  city: string | null;
  session: string;
}

export interface ScanAssessment {
  scans: number;
  sessions: number;
  cities: string[];
  flagged: boolean;
}

export const CLONE_CITY_THRESHOLD = 4;
export const CLONE_SESSION_THRESHOLD = 10;

export function assessScans(scans: ScanLite[], claimed: boolean): ScanAssessment {
  const sessions = new Set<string>();
  const cityByKey = new Map<string, string>();

  for (const s of scans) {
    sessions.add(s.session);
    const name = s.city?.trim();
    if (name) {
      const key = name.toLowerCase();
      if (!cityByKey.has(key)) cityByKey.set(key, name);
    }
  }

  const cities = [...cityByKey.values()];
  const flagged =
    cities.length >= CLONE_CITY_THRESHOLD ||
    (!claimed && sessions.size >= CLONE_SESSION_THRESHOLD);

  return { scans: scans.length, sessions: sessions.size, cities, flagged };
}