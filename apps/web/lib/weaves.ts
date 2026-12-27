import type { Lang } from "./i18n";

export const WEAVE_TYPES = [
  "Katan silk",
  "Kadhua",
  "Jamdani",
  "Tanchoi",
  "Organza (Kora)",
  "Georgette",
] as const;

const WEAVE_HI: Record<string, string> = {
  "Katan silk": "कतान रेशम",
  Kadhua: "कढ़ुआ",
  Jamdani: "जामदानी",
  Tanchoi: "तनछोई",
  "Organza (Kora)": "ऑर्गेन्ज़ा (कोरा)",
  Georgette: "जॉर्जेट",
};

export function isWeaveType(v: string): boolean {
  return (WEAVE_TYPES as readonly string[]).includes(v);
}

export function buildTitle(weave: string, label: string): string {
  const clean = label.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 40);
  return clean ? `${weave} · ${clean}` : weave;
}

export function weaveName(lang: Lang, weave: string): string {
  return lang === "hi" ? WEAVE_HI[weave] ?? weave : weave;
}

export function displayTitle(lang: Lang, title: string): string {
  if (lang !== "hi") return title;
  const [weave, ...rest] = title.split(" · ");
  const hi = WEAVE_HI[weave];
  return hi ? [hi, ...rest].join(" · ") : title;
}
