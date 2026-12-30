export type PageItem = { type: "page"; page: number } | { type: "gap"; key: string };

/**
 * Computes visible pagination items: always first, last, current and `±siblingCount` neighbours, showing a single
 * skipped page instead of an ellipsis.
 */
export const getPageItems = (current: number, pageCount: number, siblingCount = 1): PageItem[] => {
  const siblings = Number.isFinite(siblingCount) ? Math.max(0, Math.floor(siblingCount)) : 1;
  const range: number[] = [1, pageCount];
  for (let p = current - siblings; p <= current + siblings; p += 1) {
    range.push(p);
  }
  const wanted = [...new Set(range)].filter((page) => page >= 1 && page <= pageCount).sort((a, b) => a - b);

  const items: PageItem[] = [];
  wanted.forEach((page, index) => {
    const previous = wanted[index - 1];
    if (previous !== undefined) {
      if (page - previous === 2) items.push({ type: "page", page: previous + 1 });
      else if (page - previous > 2) items.push({ type: "gap", key: `after-${previous}` });
    }
    items.push({ type: "page", page });
  });

  return items;
};
