/**
 * Money helpers.
 *
 * Every amount in this package is in Egyptian pounds (EGP) and is rounded to
 * two decimals (piasters) at the boundary where it is produced. Rounding is
 * half-up on the absolute value so that a negative deduction rounds the same
 * way as the matching positive earning.
 */

/** Round an amount to piasters (2 decimals), half-up. */
export function round2(value: number): number {
  if (!Number.isFinite(value)) {
    throw new Error(`Cannot round a non-finite amount: ${String(value)}`);
  }
  const sign = value < 0 ? -1 : 1;
  return (sign * Math.round(Math.abs(value) * 100 + 1e-9)) / 100;
}

/** Round an amount down to the nearest `step` (used by the income tax rule). */
export function roundDownTo(value: number, step: number): number {
  if (step <= 0) return value;
  return Math.floor(value / step) * step;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function sum(values: readonly number[]): number {
  let total = 0;
  for (const value of values) total += value;
  return round2(total);
}
