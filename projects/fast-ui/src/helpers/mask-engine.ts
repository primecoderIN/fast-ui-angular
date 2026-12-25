/* Pure input mask engine for MaskedTextField. Server-safe. */

export type MaskSlotKind = "digit" | "letter" | "alnum";

export type MaskToken = { kind: "slot"; slot: MaskSlotKind } | { kind: "literal"; char: string };

export interface MaskedResult {
  masked: string;
  unmasked: string;
  complete: boolean;
}

const matchesSlot = (char: string, slot: MaskSlotKind): boolean => {
  if (slot === "digit") return char >= "0" && char <= "9";
  if (slot === "letter") return (char >= "a" && char <= "z") || (char >= "A" && char <= "Z");
  return (char >= "0" && char <= "9") || (char >= "a" && char <= "z") || (char >= "A" && char <= "Z");
};

export const parseMask = (pattern: string): readonly MaskToken[] => {
  const tokens: MaskToken[] = [];
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i] ?? "";
    if (ch === "\\" && i + 1 < pattern.length) {
      i += 1;
      tokens.push({ kind: "literal", char: pattern[i] ?? "" });
    } else if (ch === "9") {
      tokens.push({ kind: "slot", slot: "digit" });
    } else if (ch === "a") {
      tokens.push({ kind: "slot", slot: "letter" });
    } else if (ch === "*") {
      tokens.push({ kind: "slot", slot: "alnum" });
    } else {
      tokens.push({ kind: "literal", char: ch });
    }
  }
  return tokens;
};

export const applyMask = (input: string, pattern: string): MaskedResult => {
  const tokens = parseMask(pattern);
  const totalSlots = tokens.filter((token) => token.kind === "slot").length;
  if (totalSlots === 0) return { masked: "", unmasked: "", complete: true };

  let masked = "";
  let unmasked = "";
  let pendingLiterals = "";
  let inputIndex = 0;
  let filledSlots = 0;

  for (const token of tokens) {
    if (inputIndex >= input.length) break;

    if (token.kind === "literal") {
      pendingLiterals += token.char;
      if (input[inputIndex] === token.char) inputIndex += 1;
      continue;
    }

    let matched: string | null = null;
    while (inputIndex < input.length) {
      const candidate = input[inputIndex] ?? "";
      inputIndex += 1;
      if (matchesSlot(candidate, token.slot)) {
        matched = candidate;
        break;
      }
    }

    if (matched === null) break;

    masked += pendingLiterals + matched;
    unmasked += matched;
    pendingLiterals = "";
    filledSlots += 1;
  }

  return { masked, unmasked, complete: filledSlots === totalSlots };
};

export const maskPlaceholder = (pattern: string, slotChar = "_"): string =>
  parseMask(pattern)
    .map((token) => (token.kind === "slot" ? slotChar : token.char))
    .join("");

/** Counts how many valid slot characters appear in `text` before `caret`. */
export const countSlotsBefore = (text: string, caret: number, pattern: string): number =>
  applyMask(text.slice(0, Math.max(0, caret)), pattern).unmasked.length;

/** Finds the caret index in `masked` immediately after `slotCount` slot characters. */
export const caretAfterSlots = (masked: string, slotCount: number, pattern: string): number => {
  if (slotCount <= 0) return 0;
  const tokens = parseMask(pattern);
  let seenSlots = 0;
  let pos = 0;

  for (const token of tokens) {
    if (pos >= masked.length) break;
    pos += 1;
    if (token.kind === "slot") {
      seenSlots += 1;
      if (seenSlots >= slotCount) return pos;
    }
  }
  return masked.length;
};
