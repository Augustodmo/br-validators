import { describe, expect, it } from 'vitest';
import { cep } from '../src';

describe('cep.isValid', () => {
  it.each(['87020-000', '87020000', ' 01310-100 '])('accepts %s', (value) => {
    expect(cep.isValid(value)).toBe(true);
  });

  it.each(['8702-0000', '870200001', '87.020-000', 'abcde-fgh', '00000-000', ''])(
    'rejects %s',
    (value) => {
      expect(cep.isValid(value)).toBe(false);
    },
  );

  it('returns false for non-string input', () => {
    expect(cep.isValid(87020000 as unknown as string)).toBe(false);
  });
});

describe('cep.format', () => {
  it('formats and masks progressively', () => {
    expect(cep.format('87020000')).toBe('87020-000');
    expect(cep.format('870')).toBe('870');
    expect(cep.format('870200')).toBe('87020-0');
  });
});

describe('cep.strip', () => {
  it('keeps only digits', () => {
    expect(cep.strip('87020-000')).toBe('87020000');
  });
});

describe('cep.region', () => {
  it.each([
    ['01310-100', 'SP (capital e região metropolitana)'],
    ['13010-000', 'SP (interior e litoral)'],
    ['20040-020', 'RJ, ES'],
    ['30130-000', 'MG'],
    ['40020-000', 'BA, SE'],
    ['50010-000', 'PE, AL, PB, RN'],
    ['60060-000', 'CE, PI, MA, PA, AM, AC, AP, RR'],
    ['70040-010', 'DF, GO, TO, MT, MS, RO'],
    ['87020-000', 'PR, SC'],
    ['90010-000', 'RS'],
  ])('%s → %s', (value, expected) => {
    expect(cep.region(value)).toBe(expected);
  });

  it('returns null for an invalid CEP', () => {
    expect(cep.region('123')).toBeNull();
  });
});
