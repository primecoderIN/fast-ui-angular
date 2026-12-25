export interface ClampedProgress {
  max: number;
  value: number;
  percent: number;
}

export const clampProgress = (value: number, max = 100): ClampedProgress => {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? Math.min(safeMax, Math.max(0, value)) : 0;
  return { max: safeMax, value: safeValue, percent: (safeValue / safeMax) * 100 };
};

export interface CircleStroke {
  circumference: number;
  offset: number;
}

export const circleStroke = (percent: number, radius: number): CircleStroke => {
  const safePercent = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  const safeRadius = Number.isFinite(radius) && radius > 0 ? radius : 0;
  const circumference = 2 * Math.PI * safeRadius;
  return { circumference, offset: circumference * (1 - safePercent / 100) };
};
