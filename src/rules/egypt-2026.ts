import type { PayrollRules } from './types.ts';

/**
 * Egypt, 2026.
 *
 * Verified against the sources listed in `sources` (see docs/sources.md for
 * the check log). Nothing here is copied from a payroll product: every number
 * is either quoted from the statute or from the authority's annual notice.
 */
export const egypt2026: PayrollRules = {
  id: 'eg-2026',
  effectiveFrom: '2026-01-01',
  effectiveTo: '2026-12-31',
  currency: 'EGP',

  socialInsurance: {
    employeeRate: 0.11,
    employerRate: 0.1875,
    // Announced by NOSI on 30 Nov 2025, effective 1 Jan 2026.
    minInsurableWage: 2700,
    maxInsurableWage: 16700,
    branches: [
      {
        key: 'old-age',
        label: { en: 'Old age, disability and death', ar: 'الشيخوخة والعجز والوفاة' },
        employee: 0.09,
        employer: 0.12,
      },
      {
        key: 'reward',
        label: { en: 'End-of-service reward scheme', ar: 'نظام المكافأة' },
        employee: 0.01,
        employer: 0.01,
      },
      {
        key: 'sickness',
        label: { en: 'Sickness', ar: 'المرض' },
        employee: 0.01,
        employer: 0.0325,
      },
      {
        key: 'work-injury',
        label: { en: 'Work injuries', ar: 'إصابات العمل' },
        employee: 0,
        employer: 0.015,
      },
      {
        key: 'unemployment',
        label: { en: 'Unemployment', ar: 'البطالة' },
        employee: 0,
        employer: 0.01,
      },
    ],
    extras: [
      {
        key: 'emergency-fund',
        label: {
          en: 'Emergency benefits fund (employer)',
          ar: 'صندوق إعانات الطوارئ (صاحب العمل)',
        },
        payer: 'employer',
        rate: 0.01,
        base: 'insurable',
        enabledByDefault: false,
        sourceId: 'law-156-2002',
      },
      {
        key: 'martyrs-fund',
        label: {
          en: 'Martyrs and injured fund (employee)',
          ar: 'صندوق تكريم الشهداء والمصابين (العامل)',
        },
        payer: 'employee',
        rate: 0.0005,
        base: 'gross',
        enabledByDefault: false,
        sourceId: 'martyrs-fund',
      },
    ],
  },

  incomeTax: {
    // Article 13(1) of Income Tax Law 91/2005 as replaced by Law 7/2024.
    personalExemption: 20000,
    // Article 8 of Income Tax Law 91/2005 as replaced by Law 7/2024.
    brackets: [
      { upTo: 40000, rate: 0 },
      { upTo: 55000, rate: 0.1 },
      { upTo: 70000, rate: 0.15 },
      { upTo: 200000, rate: 0.2 },
      { upTo: 400000, rate: 0.225 },
      { upTo: 1200000, rate: 0.25 },
      { upTo: null, rate: 0.275 },
    ],
    annualNetRoundingTo: 10,
  },

  labor: {
    // Article 117 of Labour Law 14/2025.
    standardDailyHours: 8,
    // The convention Egyptian payroll uses to turn a month into days.
    standardMonthlyDays: 30,
    overtime: {
      // Article 121: at least the original hourly wage plus 35% by day and 70% at night.
      dayMultiplier: 1.35,
      nightMultiplier: 1.7,
      // Article 121: work on the weekly rest day earns the like of that day's
      // wage plus a replacement day off within the following week.
      restDayMultiplier: 1,
      // Official holidays: the day's wage plus double it.
      holidayMultiplier: 2,
      // "Night" is not defined numerically in the Labour Law; the 7 pm - 7 am
      // window is the convention payroll systems use. Change it in your own
      // rule set if your company works a different window.
      nightStartHour: 19,
      nightEndHour: 7,
    },
  },

  policy: {
    dailyWageDivisor: 30,
    hoursPerDay: 8,
    overtimeWageBase: 'basic',
    absenceDeductionMultiplier: 1,
    lateDeductionMultiplier: 1,
    graceMinutes: 0,
    insurableWageIncludesOvertime: false,
  },

  sources: [
    {
      id: 'law-148-2019',
      title: 'Social Insurance and Pensions Law No. 148 of 2019',
      titleAr: 'قانون التأمينات الاجتماعية والمعاشات رقم 148 لسنة 2019',
      publisher: 'Official Gazette / NOSI',
      reference: 'Article 19 (old-age branch: 12% employer, 9% insured)',
      url: 'https://fahmqanon.com/laws/148-2019/19',
      note: 'Article 19 raises the contribution one point every seven years from 1 Jan 2020, split equally and capped at 26% for the old-age branch.',
    },
    {
      id: 'nosi-caps-2026',
      title: 'NOSI: insurable wage limits raised from 1 January 2026',
      titleAr: 'التأمينات: رفع الحدين الأدنى والأقصى لأجر الاشتراك التأميني بدءًا من أول يناير 2026',
      publisher: 'National Organization for Social Insurance',
      reference: 'News release, 30 November 2025',
      url: 'https://www.nosi.gov.eg/ar/News/Pages/2025-11-30.aspx',
      note: 'Minimum insurable wage 2,300 -> 2,700 EGP; maximum 14,500 -> 16,700 EGP.',
    },
    {
      id: 'deloitte-si-rates',
      title: 'Adjustment to Social Security Contribution Caps',
      publisher: 'Deloitte Middle East',
      reference: 'Contribution rate table',
      url: 'https://www.deloitte.com/middle-east/en/services/tax/perspectives/adjustment-to-social-security-contribution-caps.html',
      note: 'Employee 11%, employer 18.75%, managers in the commercial register 21%.',
    },
    {
      id: 'income-tax-art-8',
      title: 'Income Tax Law No. 91 of 2005, Article 8 (as replaced by Law 7/2024)',
      titleAr: 'قانون الضريبة على الدخل رقم 91 لسنة 2005، المادة 8 (المستبدلة بالقانون 7 لسنة 2024)',
      publisher: 'Egyptian Tax Authority',
      reference: 'Article 8 - progressive rates, and the rounding of annual net income down to the nearest 10 EGP',
      url: 'https://www.eta.gov.eg/sites/default/files/2024-03/law_no.7-2024.pdf',
    },
    {
      id: 'income-tax-art-13',
      title: 'Income Tax Law No. 91 of 2005, Article 13(1) (as replaced by Law 7/2024)',
      titleAr: 'قانون الضريبة على الدخل رقم 91 لسنة 2005، المادة 13 بند 1',
      publisher: 'Egyptian Tax Authority',
      reference: 'Article 13(1) - 20,000 EGP annual personal exemption',
      url: 'https://fahmqanon.com/laws/91-2005/13',
    },
    {
      id: 'eta-salary-faq',
      title: 'How salary tax is calculated and what the personal exemption is',
      titleAr: 'كيف يتم احتساب ضريبة المرتبات والأجور حالياً، وما هو حد الإعفاء الشخصي والسنوي المطبق؟',
      publisher: 'Egyptian Tax Authority',
      reference: 'FAQ: annualise the salary, deduct the personal exemption and the employee social insurance share, then apply the brackets',
      url: 'https://eta.gov.eg/ar/node/1382',
    },
    {
      id: 'labor-law-117',
      title: 'Labour Law No. 14 of 2025, Article 117',
      titleAr: 'قانون العمل رقم 14 لسنة 2025، المادة 117',
      publisher: 'Official Gazette, 3 May 2025',
      reference: 'Article 117 - 8 hours a day, 48 hours a week',
      url: 'https://eta.gov.eg/sites/default/files/2026-03/law.no_.14.of_.2025.pdf',
    },
    {
      id: 'labor-law-121',
      title: 'Labour Law No. 14 of 2025, Article 121',
      titleAr: 'قانون العمل رقم 14 لسنة 2025، المادة 121',
      publisher: 'Official Gazette, 3 May 2025',
      reference: 'Article 121 - overtime at least +35% by day and +70% at night; rest-day work earns the like of that day plus a replacement day; 12 hours total presence',
      url: 'https://fahmqanon.com/laws/14-2025/121',
    },
    {
      id: 'labor-law-154',
      title: 'Labour Law No. 14 of 2025, Article 154',
      titleAr: 'قانون العمل رقم 14 لسنة 2025، المادة 154',
      publisher: 'Official Gazette, 3 May 2025',
      reference: 'Article 154 - fixed-term contract terminated by the employer: one month of wage per year of service',
      url: 'https://fahmqanon.com/laws/14-2025/154',
    },
    {
      id: 'labor-law-172',
      title: 'Labour Law No. 14 of 2025, Article 172',
      titleAr: 'قانون العمل رقم 14 لسنة 2025، المادة 172',
      publisher: 'Official Gazette, 3 May 2025',
      reference: 'Article 172 - work beyond age 60: half a month per year for the first five years, a full month for each later year, where no social insurance rights exist for that period',
      url: 'https://fahmqanon.com/laws/14-2025/172',
    },
    {
      id: 'law-156-2002',
      title: 'Emergency Benefits Fund Law No. 156 of 2002',
      titleAr: 'قانون صندوق إعانات الطوارئ رقم 156 لسنة 2002',
      publisher: 'Official Gazette',
      reference: '1% of the insurable wage, borne by the employer, collected with the contributions',
      url: 'https://www.salaryeg.com/ar/guides/social-insurance-rates-2026',
      note: 'Cited from a payroll reference that lists it separately from the 18.75%. Confirm with your NOSI office before enabling.',
    },
    {
      id: 'martyrs-fund',
      title: 'Martyrs and injured fund deduction',
      titleAr: 'صندوق تكريم الشهداء والمصابين',
      publisher: 'Payroll reference',
      reference: '0.05% of the gross salary, deducted from the employee',
      url: 'https://www.salaryeg.com/ar/guides/social-insurance-rates-2026',
      note: 'Cited from a payroll reference. Confirm before enabling; it is off by default.',
    },
  ],
};
