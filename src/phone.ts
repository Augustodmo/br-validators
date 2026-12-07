import { onlyDigits } from './internal/chars';
import { type State, stateOf } from './internal/ddd';

export type PhoneType = 'mobile' | 'landline';

export interface ParsedPhone {
  ddd: number;
  number: string;
  type: PhoneType;
  state: State;
}

/**
 * Drops the country code when present. Only strips "55" when the remaining
 * length still makes sense as a national number, so a DDD 55 (RS) number
 * like "55 99999-9999" is not mistaken for a country code.
 */
function national(value: string): string {
  const digits = onlyDigits(value);
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) {
    return digits.slice(2);
  }
  return digits;
}

export function parse(value: string): ParsedPhone | null {
  if (typeof value !== 'string') return null;

  const digits = national(value);
  const ddd = Number(digits.slice(0, 2));
  const number = digits.slice(2);
  const state = stateOf(ddd);

  if (!state) return null;
  if (number.length === 9 && number.startsWith('9')) return { ddd, number, type: 'mobile', state };
  if (number.length === 8 && /^[2-5]/.test(number)) return { ddd, number, type: 'landline', state };

  return null;
}

export interface ValidateOptions {
  /** Restricts validation to a single kind of line. */
  type?: PhoneType;
}

export function isValid(value: string, { type }: ValidateOptions = {}): boolean {
  const parsed = parse(value);
  if (!parsed) return false;
  return type ? parsed.type === type : true;
}

/** Formats as (00) 00000-0000 or (00) 0000-0000. Returns null if invalid. */
export function format(value: string): string | null {
  const parsed = parse(value);
  if (!parsed) return null;

  const { ddd, number } = parsed;
  const split = number.length - 4;
  return `(${ddd}) ${number.slice(0, split)}-${number.slice(split)}`;
}

/** Converts to E.164 (+5544999998888), the format used by Pix and most SMS APIs. */
export function toE164(value: string): string | null {
  const parsed = parse(value);
  return parsed ? `+55${parsed.ddd}${parsed.number}` : null;
}
