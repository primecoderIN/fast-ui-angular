export interface ParsedHotkey {
  key: string;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  mod: boolean;
}

export interface HotkeyKeyboardEventLike {
  key: string;
  code: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

const KEY_ALIASES: Record<string, string> = {
  esc: "escape",
  escape: "escape",
  space: " ",
  spacebar: " ",
  enter: "enter",
  return: "enter",
  del: "delete",
  delete: "delete",
  backspace: "backspace",
  tab: "tab",
  plus: "+",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
};

const splitCombo = (combo: string): string[] => {
  const trimmed = combo.trim();
  if (trimmed === "+") return ["+"];
  const tokens: string[] = [];
  let current = "";
  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i] ?? "";
    if (ch === "+") {
      if (current.trim() !== "") {
        tokens.push(current.trim());
        current = "";
      } else if (i === trimmed.length - 1 || trimmed[i + 1] === "+") {
        tokens.push("+");
      }
    } else {
      current += ch;
    }
  }
  if (current.trim() !== "") tokens.push(current.trim());
  return tokens;
};

export const parseHotkey = (combo: string): ParsedHotkey => {
  const result: ParsedHotkey = { key: "", ctrl: false, meta: false, alt: false, shift: false, mod: false };
  for (const rawToken of splitCombo(combo)) {
    const lower = rawToken.toLowerCase();
    if (lower === "ctrl" || lower === "control") result.ctrl = true;
    else if (lower === "meta" || lower === "cmd" || lower === "command") result.meta = true;
    else if (lower === "alt" || lower === "opt" || lower === "option") result.alt = true;
    else if (lower === "shift") result.shift = true;
    else if (lower === "mod") result.mod = true;
    else result.key = KEY_ALIASES[lower] ?? lower;
  }
  return result;
};

const keyFromCode = (code: string): string | null => {
  if (/^Key[A-Z]$/.test(code)) return code.slice(3).toLowerCase();
  if (/^Digit[0-9]$/.test(code)) return code.slice(5);
  return null;
};

export const matchesHotkey = (parsed: ParsedHotkey, event: HotkeyKeyboardEventLike, isMac: boolean): boolean => {
  if (!parsed.key || !event.key) return false;
  const expectCtrl = parsed.ctrl || (parsed.mod && !isMac);
  const expectMeta = parsed.meta || (parsed.mod && isMac);
  if (event.ctrlKey !== expectCtrl) return false;
  if (event.metaKey !== expectMeta) return false;
  if (event.altKey !== parsed.alt) return false;

  const eventKey = event.key.toLowerCase();
  const codeKey = keyFromCode(event.code);
  const keyMatches = eventKey === parsed.key || (parsed.alt && codeKey === parsed.key);
  if (!keyMatches) return false;

  const isShiftedSymbol =
    !parsed.shift && parsed.key.length === 1 && !/[a-z0-9]/.test(parsed.key) && eventKey === parsed.key;
  if (!isShiftedSymbol && event.shiftKey !== parsed.shift) return false;
  return true;
};

export const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!target || typeof target !== "object") return false;
  const element = target as {
    tagName?: string | undefined;
    isContentEditable?: boolean | undefined;
    closest?: ((selector: string) => unknown) | undefined;
  };
  const tag = element.tagName?.toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (element.isContentEditable) return true;
  if (typeof element.closest === "function") {
    return Boolean(element.closest('[contenteditable="true"], [contenteditable=""]'));
  }
  return false;
};
