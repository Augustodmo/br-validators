import { describe, expect, it } from 'vitest';
import { cnpj } from '../src';

describe('cnpj.isValid', () => {
  describe('numeric', () => {
    it.each(['11.222.333/0001-81', '11222333000181', '33.000.167/0001-01'])(
      'accepts %s',
      (value) => {
        expect(cnpj.isValid(value)).toBe(true);
      },
    );

    it.each([
      ['wrong check digits', '11.222.333/0001-82'],
      ['too short', '1122233300018'],
      ['all repeated', '00.000.000/0000-00'],
      ['empty', ''],
    ])('rejects %s', (_, value) => {
      expect(cnpj.isValid(value)).toBe(false);
    });
  });

  describe('alphanumeric', () => {
    it('accepts the example published by the Receita Federal', () => {
      expect(cnpj.isValid('12.ABC.345/01DE-35')).toBe(true);
      expect(cnpj.isValid('12ABC34501DE35')).toBe(true);
    });

    it('is case-insensitive', () => {
      expect(cnpj.isValid('12.abc.345/01de-35')).toBe(true);
    });

    it('rejects a wrong check digit', () => {
      expect(cnpj.isValid('12.ABC.345/01DE-36')).toBe(false);
    });

    it('rejects letters in the check digit positions', () => {
      expect(cnpj.isValid('12ABC34501DE3A')).toBe(false);
    });
  });

  it('returns false for non-string input', () => {
    expect(cnpj.isValid(null as unknown as string)).toBe(false);
  });
});

describe('cnpj.isAlphanumeric', () => {
  it('tells the two formats apart', () => {
    expect(cnpj.isAlphanumeric('12.ABC.345/01DE-35')).toBe(true);
    expect(cnpj.isAlphanumeric('11.222.333/0001-81')).toBe(false);
  });
});

describe('cnpj.strip', () => {
  it('removes punctuation and uppercases', () => {
    expect(cnpj.strip(' 12.abc.345/01de-35 ')).toBe('12ABC34501DE35');
  });
});

describe('cnpj.format', () => {
  it('formats both formats', () => {
    expect(cnpj.format('11222333000181')).toBe('11.222.333/0001-81');
    expect(cnpj.format('12abc34501de35')).toBe('12.ABC.345/01DE-35');
  });

  it('masks partial input progressively', () => {
    expect(cnpj.format('112')).toBe('11.2');
    expect(cnpj.format('112223330')).toBe('11.222.333/0');
  });
});

describe('cnpj.generate', () => {
  it('produces valid numeric documents', () => {
    for (let i = 0; i < 500; i++) {
      const value = cnpj.generate();
      expect(value).toMatch(/^\d{14}$/);
      expect(cnpj.isValid(value)).toBe(true);
    }
  });

  it('produces valid alphanumeric documents', () => {
    for (let i = 0; i < 500; i++) {
      const value = cnpj.generate({ alphanumeric: true });
      expect(cnpj.isAlphanumeric(value)).toBe(true);
      expect(cnpj.isValid(value)).toBe(true);
    }
  });

  it('respects the branch option and formatting', () => {
    const value = cnpj.generate({ branch: '12', formatted: true });
    expect(value).toMatch(/^\d{2}\.\d{3}\.\d{3}\/0012-\d{2}$/);
    expect(cnpj.isValid(value)).toBe(true);
  });
});
