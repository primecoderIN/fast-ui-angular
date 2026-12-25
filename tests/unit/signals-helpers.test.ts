import { describe, expect, it } from "vitest";
import {
  BREAKPOINT_MIN_WIDTH,
  breakpointStateFromWidth,
  resolveBreakpoint,
} from "../../projects/fast-ui/signals/breakpoints";
import {
  isEditableTarget,
  matchesHotkey,
  parseHotkey,
  type HotkeyKeyboardEventLike,
} from "../../projects/fast-ui/signals/hotkeys-parse";
import { deserializeStorageValue, serializeStorageValue } from "../../projects/fast-ui/signals/storage-value";

const keyEvent = (overrides: Partial<HotkeyKeyboardEventLike> = {}): HotkeyKeyboardEventLike => ({
  key: "",
  code: "",
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...overrides,
});

describe("signals pure helpers", () => {
  it("parses and matches platform-adaptive hotkeys", () => {
    const parsed = parseHotkey("mod+K");
    expect(matchesHotkey(parsed, keyEvent({ key: "k", code: "KeyK", metaKey: true }), true)).toBe(true);
    expect(matchesHotkey(parsed, keyEvent({ key: "k", code: "KeyK", ctrlKey: true }), false)).toBe(true);
    expect(matchesHotkey(parseHotkey("?"), keyEvent({ key: "?", code: "Slash", shiftKey: true }), false)).toBe(true);
    expect(isEditableTarget({ tagName: "INPUT" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "DIV" } as unknown as EventTarget)).toBe(false);
  });

  it("serializes and deserializes storage values safely", () => {
    const raw = serializeStorageValue({ compact: true, count: 4 });
    expect(deserializeStorageValue(raw, { compact: false, count: 0 })).toEqual({ compact: true, count: 4 });
    expect(deserializeStorageValue("{bad", "fallback")).toBe("fallback");
  });

  it("resolves Tailwind CSS 4 breakpoints accurately", () => {
    expect(BREAKPOINT_MIN_WIDTH.md).toBe(768);
    expect(resolveBreakpoint(500)).toBe("base");
    expect(resolveBreakpoint(1280)).toBe("xl");
    expect(breakpointStateFromWidth(1024)).toEqual({
      current: "lg",
      sm: true,
      md: true,
      lg: true,
      xl: false,
      "2xl": false,
    });
  });
});
