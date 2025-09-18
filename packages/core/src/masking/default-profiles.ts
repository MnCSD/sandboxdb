import type { MaskingProfile } from '@sandboxdb/types';

export const DEFAULT_PROFILES: MaskingProfile[] = [
  {
    name: 'pii-defaults',
    description: 'Default PII masking for common personal data fields',
    rules: [
      { columnPattern: '*email*', maskingType: 'email' },
      { columnPattern: '*mail*', maskingType: 'email' },
      { columnPattern: '*name*', maskingType: 'name' },
      { columnPattern: '*phone*', maskingType: 'phone', preserveFormat: true },
      { columnPattern: '*mobile*', maskingType: 'phone', preserveFormat: true },
      { columnPattern: '*address*', maskingType: 'address' },
      { columnPattern: '*street*', maskingType: 'address' },
      { columnPattern: '*ssn*', maskingType: 'ssn' },
      { columnPattern: '*social*', maskingType: 'ssn' },
      { columnPattern: '*credit*', maskingType: 'credit_card' },
      { columnPattern: '*card*', maskingType: 'credit_card' },
    ],
  },
  {
    name: 'demo-friendly',
    description: 'Demo-friendly data that looks realistic but photogenic',
    rules: [
      { columnPattern: '*email*', maskingType: 'custom', customFunction: 'return faker.internet.email()' },
      { columnPattern: '*name*', maskingType: 'custom', customFunction: 'return faker.person.fullName()' },
      { columnPattern: '*company*', maskingType: 'custom', customFunction: 'return faker.company.name()' },
      { columnPattern: '*title*', maskingType: 'custom', customFunction: 'return faker.person.jobTitle()' },
    ],
  },
  {
    name: 'minimal',
    description: 'Minimal masking for internal testing',
    rules: [
      { columnPattern: '*password*', maskingType: 'custom', customFunction: 'return "***MASKED***"' },
      { columnPattern: '*secret*', maskingType: 'custom', customFunction: 'return "***MASKED***"' },
      { columnPattern: '*token*', maskingType: 'custom', customFunction: 'return "***MASKED***"' },
    ],
  },
];