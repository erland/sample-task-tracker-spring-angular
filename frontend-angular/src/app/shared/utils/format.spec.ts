import { describe, expect, it } from 'vitest';

import { formatDate } from './format';

describe('formatDate', () => {
  it('returns an em dash when the date is missing', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDate(undefined)).toBe('—');
    expect(formatDate('')).toBe('—');
  });

  it('formats an ISO date into a readable short date', () => {
    const result = formatDate('2026-03-22');
    expect(result).toContain('2026');
    expect(result).not.toBe('2026-03-22');
  });
});
