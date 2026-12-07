export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function isRepeated(value: string): boolean {
  return value.length > 0 && value.split('').every((char) => char === value[0]);
}

export function randomDigits(length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) out += Math.floor(Math.random() * 10);
  return out;
}

/**
 * Applies a mask like "###.###.###-##" progressively, so partial input
 * ("1234") still comes back as "123.4". Useful for input fields.
 */
export function applyMask(value: string, mask: string): string {
  let out = '';
  let cursor = 0;

  for (const slot of mask) {
    if (cursor >= value.length) break;
    if (slot === '#') {
      out += value[cursor++];
    } else {
      out += slot;
    }
  }

  return out;
}
