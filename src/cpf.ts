import { applyMask, isRepeated, onlyDigits, randomDigits } from './internal/chars';

const LENGTH = 11;

function checkDigit(base: string): number {
  const startWeight = base.length + 1;
  let sum = 0;

  for (let i = 0; i < base.length; i++) {
    sum += Number(base[i]) * (startWeight - i);
  }

  const rest = (sum * 10) % 11;
  return rest === 10 ? 0 : rest;
}

/** Removes everything that is not a digit. */
export function strip(value: string): string {
  return onlyDigits(value);
}

export function isValid(value: string): boolean {
  if (typeof value !== 'string') return false;

  const digits = strip(value);
  if (digits.length !== LENGTH || isRepeated(digits)) return false;

  const first = checkDigit(digits.slice(0, 9));
  const second = checkDigit(digits.slice(0, 10));

  return first === Number(digits[9]) && second === Number(digits[10]);
}

/** Formats as 000.000.000-00. Partial input is masked as far as it goes. */
export function format(value: string): string {
  return applyMask(strip(value).slice(0, LENGTH), '###.###.###-##');
}

export interface GenerateOptions {
  formatted?: boolean;
}

/** Generates a random valid CPF. Meant for tests and seed data. */
export function generate({ formatted = false }: GenerateOptions = {}): string {
  let base: string;
  do {
    base = randomDigits(9);
  } while (isRepeated(base));

  const first = checkDigit(base);
  const cpf = `${base}${first}${checkDigit(base + first)}`;

  return formatted ? format(cpf) : cpf;
}
