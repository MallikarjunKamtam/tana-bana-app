import { describe, expect, it } from 'vitest';
import { healthResponseSchema } from './health.js';

describe('healthResponseSchema', () => {
  it('accepts a valid answer', () => {
    const parsed = healthResponseSchema.safeParse({
      status: 'ok',
      service: 'api',
      time: new Date().toISOString(),
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects an unknown status', () => {
    const parsed = healthResponseSchema.safeParse({
      status: 'maybe',
      service: 'api',
      time: 'now',
    });
    expect(parsed.success).toBe(false);
  });
});
