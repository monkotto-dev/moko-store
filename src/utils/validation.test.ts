import { describe, expect, it } from 'vitest';
import {
  formatCardNumber,
  formatExpiry,
  generateUniqueOrderNumber,
  isValidCardExpiry,
  isValidEmail,
  isValidIndianMobile,
  isValidIndianPincode,
  isValidUpiId,
  luhnCheck,
} from './validation';

describe('validation helpers', () => {
  it('validates emails accurately', () => {
    expect(isValidEmail('shopper@mokostore.in')).toBe(true);
    expect(isValidEmail('a@')).toBe(false);
    expect(isValidEmail('no-at-sign.com')).toBe(false);
    expect(isValidEmail('bad@domain')).toBe(false);
  });

  it('validates 10-digit Indian mobile numbers with optional +91 or 0 prefix', () => {
    expect(isValidIndianMobile('9862012345')).toBe(true);
    expect(isValidIndianMobile('+91 98620 12345')).toBe(true);
    expect(isValidIndianMobile('09862012345')).toBe(true);
    expect(isValidIndianMobile('0000000000')).toBe(false);
    expect(isValidIndianMobile('1234567890')).toBe(false);
    expect(isValidIndianMobile('986201234599')).toBe(false);
  });

  it('validates 6-digit Indian PIN codes', () => {
    expect(isValidIndianPincode('795003')).toBe(true);
    expect(isValidIndianPincode('000000')).toBe(false);
    expect(isValidIndianPincode('79500')).toBe(false);
  });

  it('validates UPI IDs', () => {
    expect(isValidUpiId('thoiba@okaxis')).toBe(true);
    expect(isValidUpiId('9862000000@ybl')).toBe(true);
    expect(isValidUpiId('invalid@')).toBe(false);
    expect(isValidUpiId('@okaxis')).toBe(false);
  });

  it('validates card numbers with Luhn check', () => {
    expect(luhnCheck('4242 4242 4242 4242')).toBe(true);
    expect(luhnCheck('4242 4242 4242 4241')).toBe(false);
    expect(luhnCheck('1234')).toBe(false);
  });

  it('validates card expiry MM/YY month range and future date', () => {
    const fixedNow = new Date(2026, 11, 3); // Dec 2026
    expect(isValidCardExpiry('12/26', fixedNow)).toBe(true);
    expect(isValidCardExpiry('01/27', fixedNow)).toBe(true);
    expect(isValidCardExpiry('11/26', fixedNow)).toBe(false);
    expect(isValidCardExpiry('01/20', fixedNow)).toBe(false);
    expect(isValidCardExpiry('99/30', fixedNow)).toBe(false);
    expect(isValidCardExpiry('00/30', fixedNow)).toBe(false);
  });

  it('formats card numbers and expiry strings cleanly', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(formatExpiry('0829')).toBe('08/29');
  });

  it('generates collision-free MOKO order numbers', () => {
    const existing = ['MOKO-1000', 'MOKO-2000'];
    const generated = generateUniqueOrderNumber(existing);
    expect(generated).toMatch(/^MOKO-[A-Z0-9]{4,5}$/);
    expect(existing).not.toContain(generated);
  });
});
