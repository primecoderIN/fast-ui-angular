import type { ConnectedPosition } from "@angular/cdk/overlay";

export type OverlayPlacement = "bottom-start" | "bottom-center" | "bottom-end" | "top-start" | "top-center" | "top-end";

export type OverlaySide = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
export type OverlayAlign = "start" | "center" | "end";

const makeBottom = (align: OverlayAlign, offsetY: number): ConnectedPosition => ({
  originX: align,
  originY: "bottom",
  overlayX: align,
  overlayY: "top",
  offsetY,
});

const makeTop = (align: OverlayAlign, offsetY: number): ConnectedPosition => ({
  originX: align,
  originY: "top",
  overlayX: align,
  overlayY: "bottom",
  offsetY: -offsetY,
});

const makeEnd = (offsetX: number): ConnectedPosition => ({
  originX: "end",
  originY: "center",
  overlayX: "start",
  overlayY: "center",
  offsetX,
});

const makeStart = (offsetX: number): ConnectedPosition => ({
  originX: "start",
  originY: "center",
  overlayX: "end",
  overlayY: "center",
  offsetX: -offsetX,
});

/** ConnectedPosition fallback list for dropdown/popover placements with automatic viewport collision flipping. */
export const placementPositions = (placement: OverlayPlacement = "bottom-start", offset = 4): ConnectedPosition[] => {
  const parts = placement.split("-");
  const side = parts[0] === "top" ? "top" : "bottom";
  const rawAlign = parts[1];
  const align: OverlayAlign = rawAlign === "start" || rawAlign === "center" || rawAlign === "end" ? rawAlign : "start";
  const altAlign: OverlayAlign = align === "start" ? "end" : align === "end" ? "start" : "start";
  if (side === "top") {
    return [makeTop(align, offset), makeBottom(align, offset), makeTop(altAlign, offset), makeBottom(altAlign, offset)];
  }
  return [makeBottom(align, offset), makeTop(align, offset), makeBottom(altAlign, offset), makeTop(altAlign, offset)];
};

/** ConnectedPosition fallback list for side + align (Tooltip, Popconfirm, HoverPopover, Popover). */
export const sideAlignPositions = (
  side: OverlaySide = "bottom",
  align: OverlayAlign = "center",
  offset = 6,
): ConnectedPosition[] => {
  switch (side) {
    case "top":
      return [makeTop(align, offset), makeBottom(align, offset), makeEnd(offset), makeStart(offset)];
    case "bottom":
      return [makeBottom(align, offset), makeTop(align, offset), makeEnd(offset), makeStart(offset)];
    case "inline-end":
    case "right":
      return [makeEnd(offset), makeStart(offset), makeBottom(align, offset), makeTop(align, offset)];
    case "inline-start":
    case "left":
      return [makeStart(offset), makeEnd(offset), makeBottom(align, offset), makeTop(align, offset)];
  }
};

/** ConnectedPosition fallback list for nested MenuSubmenu flyouts (flips to opposite horizontal edge on collision). */
export const submenuPositions = (offsetX = 4): ConnectedPosition[] => [
  { originX: "end", originY: "top", overlayX: "start", overlayY: "top", offsetX },
  { originX: "start", originY: "top", overlayX: "end", overlayY: "top", offsetX: -offsetX },
  { originX: "end", originY: "bottom", overlayX: "start", overlayY: "bottom", offsetX },
  { originX: "start", originY: "bottom", overlayX: "end", overlayY: "bottom", offsetX: -offsetX },
];

/** Default bottom-start with automatic flip to top-start / bottom-end / top-end. */
export const DROPDOWN_POSITIONS: ConnectedPosition[] = /* @__PURE__ */ placementPositions("bottom-start", 4);
export const POPOVER_END_POSITIONS: ConnectedPosition[] = /* @__PURE__ */ placementPositions("bottom-end", 6);
export const SUBMENU_POSITIONS: ConnectedPosition[] = /* @__PURE__ */ submenuPositions(4);
