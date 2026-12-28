/** Builds a compact SVG path for dark QR code modules with optional margin offset. Server-safe. */
export const qrPath = (matrix: readonly (readonly boolean[])[], margin = 0): string => {
  const parts: string[] = [];
  matrix.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x += 1;
        continue;
      }
      let end = x;
      while (end < row.length && row[end]) end += 1;
      parts.push(`M${String(x + margin)} ${String(y + margin)}h${String(end - x)}v1h${String(x - end)}z`);
      x = end;
    }
  });
  return parts.join("");
};
