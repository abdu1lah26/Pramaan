export const WEAVE_TYPES = [
  "Katan silk",
  "Kadhua",
  "Jamdani",
  "Tanchoi",
  "Organza (Kora)",
  "Georgette",
] as const;

export function isWeaveType(v: string): boolean {
  return (WEAVE_TYPES as readonly string[]).includes(v);
}

export function buildTitle(weave: string, label: string): string {
  const clean = label.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 40);
  return clean ? `${weave} · ${clean}` : weave;
}