import { applyMask, isRepeated } from './internal/chars';

const LENGTH = 14;
const ALPHANUMERIC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SHAPE = /^[0-9A-Z]{12}[0-9]{2}$/;

const FIRST_WEIGHTS = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const SECOND_WEIGHTS = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * Since July 2026 the Receita Federal issues alphanumeric CNPJs. Each
 * character is worth its ASCII code minus 48, which keeps digits unchanged
 * (so the classic numeric CNPJ is just a special case) and maps A..Z to 17..42.
 */
function charValue(char: string): number {
  return char.charCodeAt(0) - 48;
}

function checkDigit(base: string, weights: number[]): number {
  let sum = 0;

  for (let i = 0; i < base.length; i++) {
    sum += charValue(base[i] as string) * (weights[i] as number);
  }

  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

function computeCheckDigits(base: string): string {
  const first = checkDigit(base, FIRST_WEIGHTS);
  const second = checkDigit(base + first, SECOND_WEIGHTS);
  return `${first}${second}`;
}

/** Removes punctuation and spaces, and uppercases letters. */
export function strip(value: string): string {
  return value.toUpperCase().replace(/[^0-9A-Z]/g, '');
}

export function isAlphanumeric(value: string): boolean {
  return /[A-Z]/.test(strip(value));
}

export function isValid(value: string): boolean {
  if (typeof value !== 'string') return false;

  const cnpj = strip(value);
  if (cnpj.length !== LENGTH || !SHAPE.test(cnpj) || isRepeated(cnpj)) return false;

  return computeCheckDigits(cnpj.slice(0, 12)) === cnpj.slice(12);
}

/** Formats as 00.000.000/0000-00. Partial input is masked as far as it goes. */
export function format(value: string): string {
  return applyMask(strip(value).slice(0, LENGTH), '##.###.###/####-##');
}

export interface GenerateOptions {
  formatted?: boolean;
  /** Generates the new alphanumeric format. Defaults to false. */
  alphanumeric?: boolean;
  /** Branch number (the four characters after the slash). Defaults to "0001". */
  branch?: string;
}

/** Generates a random valid CNPJ. Meant for tests and seed data. */
export function generate({
  formatted = false,
  alphanumeric = false,
  branch = '0001',
}: GenerateOptions = {}): string {
  const pool = alphanumeric ? ALPHANUMERIC : ALPHANUMERIC.slice(0, 10);
  const normalizedBranch = strip(branch).padStart(4, '0').slice(-4);

  let root = '';
  do {
    root = '';
    for (let i = 0; i < 8; i++) root += pool[Math.floor(Math.random() * pool.length)];
  } while (isRepeated(root) || (alphanumeric && !/[A-Z]/.test(root)));

  const base = root + normalizedBranch;
  const cnpj = base + computeCheckDigits(base);

  return formatted ? format(cnpj) : cnpj;
}
