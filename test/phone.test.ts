import { describe, expect, it } from 'vitest';
import { phone } from '../src';

describe('phone.parse', () => {
  it('parses a mobile number in many input shapes', () => {
    const expected = { ddd: 44, number: '998765432', type: 'mobile', state: 'PR' };

    for (const input of [
      '(44) 99876-5432',
      '44998765432',
      '+55 44 99876-5432',
      '5544998765432',
      '+55 (44) 9 9876-5432',
    ]) {
      expect(phone.parse(input)).toEqual(expected);
    }
  });

  it('parses a landline', () => {
    expect(phone.parse('(11) 3456-7890')).toEqual({
      ddd: 11,
      number: '34567890',
      type: 'landline',
      state: 'SP',
    });
  });

  it('does not confuse DDD 55 with the country code', () => {
    expect(phone.parse('(55) 99876-5432')).toMatchObject({ ddd: 55, state: 'RS' });
  });

  it.each([
    ['nonexistent DDD', '(20) 99876-5432'],
    ['mobile not starting with 9', '(44) 89876-5432'],
    ['landline starting with 6', '(44) 6234-5678'],
    ['too short', '(44) 9876-543'],
    ['too long', '(44) 998765-43210'],
    ['empty', ''],
  ])('returns null for %s', (_, value) => {
    expect(phone.parse(value)).toBeNull();
  });

  it('returns null for non-string input', () => {
    expect(phone.parse(44998765432 as unknown as string)).toBeNull();
  });
});

describe('phone.isValid', () => {
  it('validates any type by default', () => {
    expect(phone.isValid('(44) 99876-5432')).toBe(true);
    expect(phone.isValid('(44) 3222-1234')).toBe(true);
    expect(phone.isValid('(44) 1234')).toBe(false);
  });

  it('can restrict to a type', () => {
    expect(phone.isValid('(44) 99876-5432', { type: 'mobile' })).toBe(true);
    expect(phone.isValid('(44) 99876-5432', { type: 'landline' })).toBe(false);
    expect(phone.isValid('(44) 3222-1234', { type: 'landline' })).toBe(true);
  });
});

describe('phone.format', () => {
  it('formats mobile and landline numbers', () => {
    expect(phone.format('+5544998765432')).toBe('(44) 99876-5432');
    expect(phone.format('4432221234')).toBe('(44) 3222-1234');
  });

  it('returns null when invalid', () => {
    expect(phone.format('123')).toBeNull();
  });
});

describe('phone.toE164', () => {
  it('converts to the international format', () => {
    expect(phone.toE164('(44) 99876-5432')).toBe('+5544998765432');
  });

  it('returns null when invalid', () => {
    expect(phone.toE164('123')).toBeNull();
  });
});
