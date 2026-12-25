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

export const KIND_HINTS: Record<string, string> = {
  macro_edge:
    "Take a sharp close-up of the edge of the saree where the loom pin marks show, or the back of the brocade with the loose thread floats.",
  macro_tag:
    "Take one photo of a corner motif with the hangtag and its printed serial number in the same picture.",
};

export function kindLabel(kind: string): string {
  if (kind === "piece_registered") return "Registered";
  return KINDS.find((k) => k.value === kind)?.label ?? kind.replace(/_/g, " ");
}
