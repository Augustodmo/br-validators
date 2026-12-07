import * as cnpj from './cnpj';
import * as cpf from './cpf';
import * as phone from './phone';

export type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'phone' | 'evp';

const EMAIL_MAX_LENGTH = 77;
const EMAIL =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const EVP = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PHONE = /^\+55\d{10,11}$/;

/**
 * Detects the type of a Pix key following the DICT rules from the Banco
 * Central. Phone keys must carry the "+55" prefix; that is what separates
 * them from an 11-digit CPF.
 */
export function detectType(key: string): PixKeyType | null {
  if (typeof key !== 'string') return null;

  const value = key.trim();

  if (EVP.test(value)) return 'evp';
  if (value.includes('@')) {
    return value.length <= EMAIL_MAX_LENGTH && EMAIL.test(value) ? 'email' : null;
  }
  if (value.startsWith('+')) {
    return PHONE.test(value.replace(/[\s()-]/g, '')) && phone.isValid(value) ? 'phone' : null;
  }
  if (cpf.isValid(value)) return 'cpf';
  if (cnpj.isValid(value)) return 'cnpj';

  return null;
}

export function isValid(key: string, type?: PixKeyType): boolean {
  const detected = detectType(key);
  if (!detected) return false;
  return type ? detected === type : true;
}

/**
 * Returns the key in the canonical form expected by the DICT:
 * documents without punctuation, phone in E.164, e-mail and EVP in lowercase.
 */
export function normalize(key: string): string | null {
  const type = detectType(key);
  const value = typeof key === 'string' ? key.trim() : '';

  switch (type) {
    case 'cpf':
      return cpf.strip(value);
    case 'cnpj':
      return cnpj.strip(value);
    case 'phone':
      return phone.toE164(value);
    case 'email':
    case 'evp':
      return value.toLowerCase();
    default:
      return null;
  }
}
