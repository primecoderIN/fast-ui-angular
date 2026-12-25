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
): number[] => {
  const before = sizes[index];
  const after = sizes[index + 1];
  if (before === undefined || after === undefined) return [...sizes];
  const pair = before + after;
  const least = minimums[index] ?? 0;
  const most = pair - (minimums[index + 1] ?? 0);
  const next = Math.min(Math.max(before + delta, least), Math.max(most, least));
  const result = [...sizes];
  result[index] = next;
  result[index + 1] = pair - next;
  return result;
};

export const dividerRange = (
  sizes: readonly number[],
  index: number,
  minimums: readonly number[],
): { min: number; max: number } => {
  const pair = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
  return { min: minimums[index] ?? 0, max: pair - (minimums[index + 1] ?? 0) };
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
