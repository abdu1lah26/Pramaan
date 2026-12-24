export const KINDS = [
  { value: "warp_set", label: "Warp threads set" },
  { value: "weaving_started", label: "Weaving started" },
  { value: "weaving_half", label: "Weaving 50% complete" },
  { value: "zari_work", label: "Zari work" },
  { value: "finished", label: "Weaving finished" },
];

export function kindLabel(kind: string): string {
  if (kind === "piece_registered") return "Registered";
  return KINDS.find((k) => k.value === kind)?.label ?? kind.replace(/_/g, " ");
}