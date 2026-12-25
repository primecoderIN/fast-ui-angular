export interface GaugeBand {
  upTo: number;
  color: string;
}

export const clampGaugeValue = (value: number, min: number, max: number): number => {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
};

export const gaugeFraction = (value: number, min: number, max: number): number => {
  if (max <= min) return 0;
  return (clampGaugeValue(value, min, max) - min) / (max - min);
};

export const gaugeBandColor = (value: number, bands: readonly GaugeBand[]): string | undefined => {
  if (bands.length === 0) return undefined;
  const sorted = [...bands].sort((a, b) => a.upTo - b.upTo);
  return (sorted.find((band) => value <= band.upTo) ?? sorted[sorted.length - 1])?.color;
};
