export type PageItem = { type: "page"; page: number } | { type: "gap"; key: string };

/**
 * Computes visible pagination items: always first, last, current and ±1 neighbours, showing a single skipped page
 * instead of an ellipsis.
 */
export const getPageItems = (current: number, pageCount: number): PageItem[] => {
  const wanted = [...new Set([1, current - 1, current, current + 1, pageCount])]
    .filter((page) => page >= 1 && page <= pageCount)
    .sort((a, b) => a - b);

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
