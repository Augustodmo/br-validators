import { describe, expect, it } from 'vitest';
import { pix } from '../src';

describe('pix.detectType', () => {
  it.each([
    ['529.982.247-25', 'cpf'],
    ['52998224725', 'cpf'],
    ['11.222.333/0001-81', 'cnpj'],
    ['12.ABC.345/01DE-35', 'cnpj'],
    ['augusto@exemplo.com.br', 'email'],
    ['+5544998765432', 'phone'],
    ['+55 (44) 99876-5432', 'phone'],
    ['123e4567-e89b-42d3-a456-426614174000', 'evp'],
    ['123E4567-E89B-42D3-A456-426614174000', 'evp'],
  ])('%s → %s', (key, expected) => {
    expect(pix.detectType(key)).toBe(expected);
  });

  it('treats 11 digits without +55 as CPF, never as phone', () => {
    expect(pix.detectType('44998765432')).toBeNull();
  });

  it.each([
    ['invalid CPF', '529.982.247-26'],
    ['phone with nonexistent DDD', '+5520998765432'],
    ['phone from another country', '+14155552671'],
    ['malformed e-mail', 'augusto@'],
    ['e-mail longer than 77 characters', `${'a'.repeat(70)}@exemplo.com`],
    ['UUID that is not v4', '123e4567-e89b-12d3-a456-426614174000'],
    ['random text', 'chave-qualquer'],
    ['empty', ''],
  ])('returns null for %s', (_, key) => {
    expect(pix.detectType(key)).toBeNull();
  });

  it('returns null for non-string input', () => {
    expect(pix.detectType(undefined as unknown as string)).toBeNull();
  });
});

describe('pix.isValid', () => {
  it('accepts any valid key by default', () => {
    expect(pix.isValid('augusto@exemplo.com.br')).toBe(true);
    expect(pix.isValid('nada')).toBe(false);
  });

  it('can require a specific type', () => {
    expect(pix.isValid('52998224725', 'cpf')).toBe(true);
    expect(pix.isValid('52998224725', 'cnpj')).toBe(false);
  });
});

describe('pix.normalize', () => {
  it.each([
    ['529.982.247-25', '52998224725'],
    ['11.222.333/0001-81', '11222333000181'],
    ['12.abc.345/01de-35', '12ABC34501DE35'],
    ['+55 (44) 99876-5432', '+5544998765432'],
    ['  Augusto@Exemplo.com.br ', 'augusto@exemplo.com.br'],
    ['123E4567-E89B-42D3-A456-426614174000', '123e4567-e89b-42d3-a456-426614174000'],
  ])('%s → %s', (key, expected) => {
    expect(pix.normalize(key)).toBe(expected);
  });

  it('returns null for an invalid key', () => {
    expect(pix.normalize('nada')).toBeNull();
    expect(pix.normalize(42 as unknown as string)).toBeNull();
  });
});
