import { describe, expect, it } from 'vitest';

import { createSubmitState } from './submit-state';

describe('createSubmitState', () => {
  it('captures a successful submission', async () => {
    const state = createSubmitState();

    const result = await state.submit(async () => 42, 'Saved.');

    expect(result).toBe(42);
    expect(state.submitting()).toBe(false);
    expect(state.error()).toBeNull();
    expect(state.success()).toBe('Saved.');
  });

  it('captures a failed submission', async () => {
    const state = createSubmitState();

    const result = await state.submit(async () => {
      throw new Error('Nope');
    });

    expect(result).toBeNull();
    expect(state.submitting()).toBe(false);
    expect(state.success()).toBeNull();
    expect(state.error()).toBe('Nope');
  });
});
