// Passwords the administrator reads aloud or sends by message: no look-alike characters (0/O, 1/l/I).
const LETTERS = 'abcdefghjkmnpqrstuvwxyz';
const UPPER = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const DIGITS = '23456789';
export const DESIGNER_PASSWORD_MIN_LENGTH = 6;

function pick(alphabet: string, random: Uint32Array, index: number) {
  return alphabet[random[index] % alphabet.length];
}

export function generateDesignerPassword(length = 10): string {
  const size = Math.max(length, 8);
  const random = new Uint32Array(size * 2);
  crypto.getRandomValues(random);
  const all = LETTERS + UPPER + DIGITS;
  const chars = [pick(UPPER, random, 0), pick(LETTERS, random, 1), pick(DIGITS, random, 2), pick(DIGITS, random, 3)];
  for (let i = chars.length; i < size; i++) chars.push(pick(all, random, i));
  // Shuffle so the guaranteed character classes are not always at the start.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = random[size + i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function isValidDesignerPassword(password: string): boolean {
  return password.length >= DESIGNER_PASSWORD_MIN_LENGTH && password.trim() === password;
}
