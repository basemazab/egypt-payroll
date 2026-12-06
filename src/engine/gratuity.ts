import { round2 } from '../money.ts';

export type GratuityReason =
  | 'fixed-term-employer-termination'
  | 'economic-termination'
  | 'after-retirement-age';

export interface GratuityInput {
  reason: GratuityReason;
  yearsOfService: number;
  /** Last monthly wage the gratuity is computed on. */
  lastMonthlyWage: number;
}

export interface GratuityTier {
  fromYear: number;
  toYear: number | null;
  monthsPerYear: number;
  amount: number;
}

export interface GratuityResult {
  amount: number;
  tiers: GratuityTier[];
  rule: {
    sourceId: string;
    label: { en: string; ar: string };
  };
}

interface TierSpec {
  monthsPerYear: number;
  upToYear: number | null;
}

const TIERS: Record<GratuityReason, { sourceId: string; label: { en: string; ar: string }; tiers: TierSpec[] }> = {
  'fixed-term-employer-termination': {
    sourceId: 'labor-law-154',
    label: {
      en: 'Fixed-term contract ended by the employer: one month per year',
      ar: 'إنهاء صاحب العمل لعقد محدد المدة: شهر عن كل سنة',
    },
    tiers: [{ monthsPerYear: 1, upToYear: null }],
  },
  'economic-termination': {
    sourceId: 'labor-law-241',
    label: {
      en: 'Termination for economic reasons: one month for each of the first five years, one and a half months for each later year',
      ar: 'الإنهاء لأسباب اقتصادية: شهر عن كل سنة من الخمس الأولى وشهر ونصف عن كل سنة بعدها',
    },
    tiers: [
      { monthsPerYear: 1, upToYear: 5 },
      { monthsPerYear: 1.5, upToYear: null },
    ],
  },
  'after-retirement-age': {
    sourceId: 'labor-law-172',
    label: {
      en: 'Service beyond age 60: half a month for each of the first five years, one month for each later year',
      ar: 'العمل بعد سن الستين: نصف شهر عن كل سنة من الخمس الأولى وشهر عن كل سنة بعدها',
    },
    tiers: [
      { monthsPerYear: 0.5, upToYear: 5 },
      { monthsPerYear: 1, upToYear: null },
    ],
  },
};

/**
 * End-of-service gratuity.
 *
 * Three different rates exist in Labour Law 14/2025 depending on how the
 * service ended, and the law does not provide a general gratuity for every
 * termination: old-age insurance is meant to cover that. Pick the reason that
 * matches the case, and read docs/sources.md before relying on the number.
 */
export function calculateEndOfServiceGratuity(input: GratuityInput): GratuityResult {
  if (input.yearsOfService < 0) throw new Error('yearsOfService cannot be negative');
  if (input.lastMonthlyWage < 0) throw new Error('lastMonthlyWage cannot be negative');

  const spec = TIERS[input.reason];
  const tiers: GratuityTier[] = [];
  let consumed = 0;
  let amount = 0;

  for (const tier of spec.tiers) {
    const upper = tier.upToYear === null ? input.yearsOfService : Math.min(tier.upToYear, input.yearsOfService);
    const years = Math.max(0, upper - consumed);
    if (years > 0) {
      const tierAmount = round2(years * tier.monthsPerYear * input.lastMonthlyWage);
      tiers.push({
        fromYear: consumed + 1,
        toYear: tier.upToYear === null ? null : upper,
        monthsPerYear: tier.monthsPerYear,
        amount: tierAmount,
      });
      amount += tierAmount;
    }
    consumed = upper;
    if (consumed >= input.yearsOfService) break;
  }

  return {
    amount: round2(amount),
    tiers,
    rule: { sourceId: spec.sourceId, label: spec.label },
  };
}
