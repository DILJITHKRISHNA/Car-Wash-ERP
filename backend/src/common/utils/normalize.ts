/**
 * Input normalizers shared by DTO `@Transform`s and search, so what's
 * stored and what's searched are always in the same shape.
 */

export function trimString(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

/** "+91 90000-12345" and "+919000012345" must be the same customer. */
export function normalizePhone(value: unknown): unknown {
  return typeof value === 'string' ? value.replace(/[\s-]/g, '') : value;
}

/** "kl-07 ef 7734" and "KL07EF7734" must be the same vehicle. */
export function normalizeRegNumber(value: unknown): unknown {
  return typeof value === 'string'
    ? value.replace(/[\s-]/g, '').toUpperCase()
    : value;
}
