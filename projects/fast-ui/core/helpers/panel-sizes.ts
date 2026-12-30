/** Pure percentage sizing arithmetic for ResizablePanels. Server-safe. */

export const normalizeSizes = (count: number, given: readonly (number | undefined)[] = []): number[] => {
  if (count <= 0) return [];
  const known = Array.from({ length: count }, (_, index) => {
    const size = given[index];
    return size !== undefined && size > 0 ? size : undefined;
  });
  const used = known.reduce<number>((sum, size) => sum + (size ?? 0), 0);
  const missing = known.filter((size) => size === undefined).length;
  const share = missing === 0 ? 0 : used >= 100 || used === 0 ? 100 / count : (100 - used) / missing;
  const raw = known.map((size) => size ?? share);
  const total = raw.reduce((sum, size) => sum + size, 0) || 1;
  return raw.map((size) => (size / total) * 100);
};

export const resizeSizes = (
  sizes: readonly number[],
  index: number,
  delta: number,
  minimums: readonly number[],
  maximums?: readonly (number | undefined)[],
): number[] => {
  const before = sizes[index];
  const after = sizes[index + 1];
  if (before === undefined || after === undefined) return [...sizes];
  const pair = before + after;
  const minA = minimums[index] ?? 0;
  const minB = minimums[index + 1] ?? 0;
  const maxA = maximums?.[index] ?? 100;
  const maxB = maximums?.[index + 1] ?? 100;
  const least = Math.max(minA, pair - maxB);
  const most = Math.min(maxA, pair - minB);
  const next = least > most ? before : Math.min(Math.max(before + delta, least), most);
  const result = [...sizes];
  result[index] = next;
  result[index + 1] = pair - next;
  return result;
};

export const dividerRange = (
  sizes: readonly number[],
  index: number,
  minimums: readonly number[],
  maximums?: readonly (number | undefined)[],
): { min: number; max: number } => {
  const before = sizes[index] ?? 0;
  const pair = before + (sizes[index + 1] ?? 0);
  const minA = minimums[index] ?? 0;
  const minB = minimums[index + 1] ?? 0;
  const maxA = maximums?.[index] ?? 100;
  const maxB = maximums?.[index + 1] ?? 100;
  const least = Math.max(0, minA, pair - maxB);
  const most = Math.min(pair, maxA, pair - minB);
  if (least > most) {
    const pinned = Math.max(0, Math.min(pair, before));
    return { min: pinned, max: pinned };
  }
  return { min: least, max: most };
};

export const reconcileSizes = (
  previous: { ids: readonly string[]; sizes: readonly number[] },
  panels: readonly { id: string; defaultSize?: number | undefined }[],
): number[] =>
  normalizeSizes(
    panels.length,
    panels.map((panel) => {
      const at = previous.ids.indexOf(panel.id);
      return at === -1 ? panel.defaultSize : previous.sizes[at];
    }),
  );

export const sameIds = (ids: readonly string[], panels: readonly { id: string }[]): boolean =>
  ids.length === panels.length && panels.every((panel, index) => panel.id === ids[index]);
