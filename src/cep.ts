import { applyMask, onlyDigits } from './internal/chars';

const LENGTH = 8;

export type CepRegion =
  | 'SP (capital e região metropolitana)'
  | 'SP (interior e litoral)'
  | 'RJ, ES'
  | 'MG'
  | 'BA, SE'
  | 'PE, AL, PB, RN'
  | 'CE, PI, MA, PA, AM, AC, AP, RR'
  | 'DF, GO, TO, MT, MS, RO'
  | 'PR, SC'
  | 'RS';

const REGIONS: readonly CepRegion[] = [
  'SP (capital e região metropolitana)',
  'SP (interior e litoral)',
  'RJ, ES',
  'MG',
  'BA, SE',
  'PE, AL, PB, RN',
  'CE, PI, MA, PA, AM, AC, AP, RR',
  'DF, GO, TO, MT, MS, RO',
  'PR, SC',
  'RS',
];

export function strip(value: string): string {
  return onlyDigits(value);
}

export function isValid(value: string): boolean {
  if (typeof value !== 'string') return false;
  if (!/^\s*\d{5}-?\d{3}\s*$/.test(value)) return false;

  return strip(value) !== '00000000';
}

/** Formats as 00000-000. Partial input is masked as far as it goes. */
export function format(value: string): string {
  return applyMask(strip(value).slice(0, LENGTH), '#####-###');
}

/**
 * Returns the postal region of a CEP, based on its first digit
 * (Correios divides the country into ten regions).
 */
export function region(value: string): CepRegion | null {
  if (!isValid(value)) return null;
  return REGIONS[Number(strip(value)[0])] as CepRegion;
}
