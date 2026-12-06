import type { PayrollRules } from './types.ts';
import { egypt2026 } from './egypt-2026.ts';

/**
 * Egypt, 2025.
 *
 * The income tax brackets and the personal exemption are unchanged from
 * 1 March 2024, so they are shared with the 2026 rule set. The social
 * insurance limits are the ones NOSI set for 2025.
 */
export const egypt2025: PayrollRules = {
  ...egypt2026,
  id: 'eg-2025',
  effectiveFrom: '2025-01-01',
  effectiveTo: '2025-12-31',
  socialInsurance: {
    ...egypt2026.socialInsurance,
    minInsurableWage: 2300,
    maxInsurableWage: 14500,
  },
  sources: [
    ...egypt2026.sources,
    {
      id: 'nosi-caps-2025',
      title: 'Insurable wage limits raised from 1 January 2025',
      titleAr: 'رفع الحدين الأدنى والأقصى لأجر الاشتراك التأميني من أول يناير 2025',
      publisher: 'State Information Service / NOSI',
      reference: 'Minimum 2,000 -> 2,300 EGP; maximum 12,600 -> 14,500 EGP',
      url: 'https://www.sis.gov.eg/Story/292058',
    },
  ],
};
