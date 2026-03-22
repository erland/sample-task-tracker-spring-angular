import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';

import { ApiError, toApiError } from './http-error';

describe('toApiError', () => {
  it('preserves ApiError instances', () => {
    const error = new ApiError('Already mapped', 418, 'TEAPOT', ['detail']);

    expect(toApiError(error)).toBe(error);
  });

  it('maps HttpErrorResponse payloads with validation details', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Validation failed',
        details: ['name is required', 'teamId is required']
      }
    });

    const mapped = toApiError(error);
    expect(mapped).toBeInstanceOf(ApiError);
    expect(mapped.status).toBe(400);
    expect(mapped.code).toBe('VALIDATION_FAILED');
    expect(mapped.details).toEqual(['name is required', 'teamId is required']);
    expect(mapped.message).toContain('Validation failed');
    expect(mapped.message).toContain('name is required');
  });

  it('falls back to a generic message for unknown failures', () => {
    const mapped = toApiError('boom');

    expect(mapped.status).toBe(0);
    expect(mapped.message).toBe('Unexpected request failure');
  });
});
