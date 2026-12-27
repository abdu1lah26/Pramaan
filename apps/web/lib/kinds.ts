import { DICT, type Key } from "./i18n";

export const KINDS = [
  { value: "warp_set", label: "Warp threads set" },
  { value: "weaving_started", label: "Weaving started" },
  { value: "weaving_half", label: "Weaving 50% complete" },
  { value: "zari_work", label: "Zari work" },
  { value: "macro_edge", label: "Close-up: weave edge or back" },
  { value: "macro_tag", label: "Close-up: corner beside the tag" },
  { value: "finished", label: "Weaving finished" },
];

export const PHOTO_REQUIRED = ["macro_edge", "macro_tag"];

export function kindLabel(kind: string): string {
  if (kind === "piece_registered") return "Registered";
  return KINDS.find((k) => k.value === kind)?.label ?? kind.replace(/_/g, " ");
}

type T = (key: Key, vars?: Record<string, string | number>) => string;

export function kindName(t: T, kind: string): string {
  const key = `kind_${kind}`;
  return key in DICT ? t(key as Key) : kind.replace(/_/g, " ");
}

export function kindHint(t: T, kind: string): string | null {
  const key = `hint_${kind}`;
  return key in DICT ? t(key as Key) : null;
}
