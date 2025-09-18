import { faker } from '@faker-js/faker';
import type { MaskingProfile, MaskingRule } from '@sandboxdb/types';

export class MaskingEngine {
  private profiles = new Map<string, MaskingProfile>();

  constructor() {
    // Load default profiles
    this.loadDefaultProfiles();
  }

  addProfile(profile: MaskingProfile): void {
    this.profiles.set(profile.name, profile);
  }

  getProfile(name: string): MaskingProfile | undefined {
    return this.profiles.get(name);
  }

  maskRow(row: Record<string, any>, tableName: string, profileName: string): Record<string, any> {
    const profile = this.profiles.get(profileName);
    if (!profile) {
      throw new Error(`Masking profile not found: ${profileName}`);
    }

    const maskedRow = { ...row };

    for (const [columnName, value] of Object.entries(row)) {
      const rule = this.findMatchingRule(profile.rules, tableName, columnName);
      if (rule) {
        maskedRow[columnName] = this.applyMasking(value, rule);
      }
    }

    return maskedRow;
  }

  private findMatchingRule(
    rules: MaskingRule[],
    tableName: string,
    columnName: string
  ): MaskingRule | null {
    for (const rule of rules) {
      const pattern = rule.columnPattern.toLowerCase();
      const fullColumnName = `${tableName}.${columnName}`.toLowerCase();
      const shortColumnName = columnName.toLowerCase();

      if (this.matchesPattern(pattern, fullColumnName) ||
          this.matchesPattern(pattern, shortColumnName)) {
        return rule;
      }
    }
    return null;
  }

  private matchesPattern(pattern: string, columnName: string): boolean {
    // Simple pattern matching - could be enhanced with regex
    if (pattern.includes('*')) {
      const regexPattern = pattern.replace(/\\*/g, '.*');
      return new RegExp(`^${regexPattern}$`).test(columnName);
    }
    return pattern === columnName;
  }

  private applyMasking(value: any, rule: MaskingRule): any {
    if (value === null || value === undefined) {
      return value;
    }

    switch (rule.maskingType) {
      case 'email':
        return faker.internet.email();

      case 'name':
        return faker.person.fullName();

      case 'phone':
        return rule.preserveFormat
          ? this.preservePhoneFormat(value.toString())
          : faker.phone.number();

      case 'address':
        return faker.location.streetAddress();

      case 'ssn':
        return this.generateSSN();

      case 'credit_card':
        return faker.finance.creditCardNumber();

      case 'custom':
        if (rule.customFunction) {
          return this.executeCustomFunction(rule.customFunction, value);
        }
        return value;

      default:
        return value;
    }
  }

  private preservePhoneFormat(original: string): string {
    // Preserve original format but replace digits
    let masked = '';
    for (const char of original) {
      if (/\\d/.test(char)) {
        masked += Math.floor(Math.random() * 10);
      } else {
        masked += char;
      }
    }
    return masked;
  }

  private generateSSN(): string {
    const area = Math.floor(Math.random() * 900) + 100;
    const group = Math.floor(Math.random() * 90) + 10;
    const serial = Math.floor(Math.random() * 9000) + 1000;
    return `${area}-${group}-${serial}`;
  }

  private executeCustomFunction(functionCode: string, value: any): any {
    try {
      // Simple custom function execution - in production, would need sandboxing
      const func = new Function('value', 'faker', functionCode);
      return func(value, faker);
    } catch (error) {
      console.warn('Custom masking function failed:', error);
      return value;
    }
  }

  private loadDefaultProfiles(): void {
    // Default PII masking profile
    this.addProfile({
      name: 'pii-defaults',
      description: 'Default PII masking rules',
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
    });
  }
}