export const sparklinePoints = (values: readonly number[]): [number, number][] => {
  const finite = values.filter((value) => Number.isFinite(value));
  if (finite.length === 0) return [];
  if (finite.length === 1)
    return [
      [0, 50],
      [100, 50],
    ];
  const min = Math.min(...finite);
  const max = Math.max(...finite);
  const span = max - min;
  return finite.map((value, index) => [
    (index / (finite.length - 1)) * 100,
    span === 0 ? 50 : 100 - ((value - min) / span) * 100,
  ]);
};

const write = (n: number): string => String(Math.round(n * 100) / 100);

export const sparklinePath = (values: readonly number[]): string =>
  sparklinePoints(values)
    .map(([x, y], index) => `${index === 0 ? "M" : "L"}${write(x)} ${write(y)}`)
    .join(" ");

export const sparklineAreaPath = (values: readonly number[]): string => {
  const line = sparklinePath(values);
  return line === "" ? "" : `${line} L100 100 L0 100 Z`;
};
