export interface GaugeBand {
  upTo: number;
  color: string;
}

export const clampGaugeValue = (value: number, min: number, max: number): number => {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) ? max : 100;
  if (!Number.isFinite(value) || safeMax <= safeMin) return safeMin;
  return Math.min(Math.max(value, safeMin), safeMax);
};

export const gaugeFraction = (value: number, min: number, max: number): number => {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) ? max : 100;
  if (safeMax <= safeMin) return 0;
  return (clampGaugeValue(value, safeMin, safeMax) - safeMin) / (safeMax - safeMin);
};

export const gaugeBandColor = (value: number, bands: readonly GaugeBand[]): string | undefined => {
  if (bands.length === 0) return undefined;
  const sorted = [...bands].sort((a, b) => a.upTo - b.upTo);
  return (sorted.find((band) => value <= band.upTo) ?? sorted[sorted.length - 1])?.color;
};
