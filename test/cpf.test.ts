import { describe, expect, it } from 'vitest';
import { cpf } from '../src';

describe('cpf.isValid', () => {
  it.each(['529.982.247-25', '52998224725', ' 529 982 247 25 ', '111.444.777-35'])(
    'accepts %s',
    (value) => {
      expect(cpf.isValid(value)).toBe(true);
    },
  );

  it.each([
    ['wrong first check digit', '529.982.247-35'],
    ['wrong second check digit', '529.982.247-24'],
    ['too short', '5299822472'],
    ['too long', '529982247251'],
    ['all repeated digits', '111.111.111-11'],
    ['empty', ''],
  ])('rejects %s', (_, value) => {
    expect(cpf.isValid(value)).toBe(false);
  });

  it('turns a remainder of 10 into check digit 0', () => {
    expect(cpf.isValid('100.006.185-00')).toBe(true);
    expect(cpf.isValid('100.006.185-10')).toBe(false);
  });

  it('returns false for non-string input instead of throwing', () => {
    expect(cpf.isValid(undefined as unknown as string)).toBe(false);
    expect(cpf.isValid(52998224725 as unknown as string)).toBe(false);
  });
});

describe('cpf.format', () => {
  it('formats a full CPF', () => {
    expect(cpf.format('52998224725')).toBe('529.982.247-25');
  });

  it('masks partial input progressively', () => {
    expect(cpf.format('529')).toBe('529');
    expect(cpf.format('5299')).toBe('529.9');
    expect(cpf.format('529982247')).toBe('529.982.247');
    expect(cpf.format('5299822472')).toBe('529.982.247-2');
  });

  it('ignores extra digits and punctuation', () => {
    expect(cpf.format('529.982.247-2599')).toBe('529.982.247-25');
  });
});

describe('cpf.generate', () => {
  it('always produces valid documents', () => {
    for (let i = 0; i < 500; i++) {
      expect(cpf.isValid(cpf.generate())).toBe(true);
    }
  });

  it('can return the formatted version', () => {
    expect(cpf.generate({ formatted: true })).toMatch(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
  });
});
