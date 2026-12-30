/** Pure caret-aware mention parsing and replacement helpers for MentionsInput. Server-safe. */

export interface ActiveMention {
  /** Index of the trigger character (e.g. `"@"`). */
  start: number;
  /** Text following the trigger up to the caret. */
  query: string;
}

/**
 * Finds the active mention at `caret`, or `null`. Requires the trigger to sit at the start of text or after
 * whitespace (so emails like `"me@example.com"` never trigger) and contain no whitespace up to `caret`.
 */
export const findMention = (text: string, caret: number, trigger = "@"): ActiveMention | null => {
  if (!trigger) return null;
  const before = text.slice(0, caret);
  const start = before.lastIndexOf(trigger);
  if (start === -1) return null;
  const preceding = start === 0 ? "" : before.charAt(start - 1);
  if (preceding !== "" && !/\s/.test(preceding)) return null;
  const query = before.slice(start + trigger.length);
  if (/\s/.test(query)) return null;
  return { start, query };
};

/** Replaces `mention` up to `caret` with `${trigger}${label} ` and returns updated text + new caret index. */
export const applyMention = (
  text: string,
  mention: ActiveMention,
  label: string,
  caret: number,
  trigger = "@",
): { text: string; caret: number } => {
  const inserted = `${trigger}${label} `;
  const after = text.slice(caret);
  return { text: `${text.slice(0, mention.start)}${inserted}${after}`, caret: mention.start + inserted.length };
};
