import { HttpErrorResponse } from '@angular/common/http';

export type ErrorPayload = {
  code?: string;
  message?: string;
  details?: string[];
};

function isErrorPayload(value: unknown): value is ErrorPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    candidate['code'] === undefined || typeof candidate['code'] === 'string'
  ) && (
    candidate['message'] === undefined || typeof candidate['message'] === 'string'
  ) && (
    candidate['details'] === undefined || (Array.isArray(candidate['details']) && candidate['details'].every((entry) => typeof entry === 'string'))
  );
}

function toUserMessage(payload: ErrorPayload | null, status: number): string {
  if (!payload) {
    return `Request failed with status ${status}`;
  }
  if (payload.details?.length) {
    return `${payload.message ?? 'Request validation failed'}: ${payload.details.join('; ')}`;
  }
  return payload.message ?? `Request failed with status ${status}`;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details: string[];

  constructor(message: string, status: number, code?: string, details: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof HttpErrorResponse) {
    const payload = isErrorPayload(error.error) ? error.error : null;
    return new ApiError(
      toUserMessage(payload, error.status),
      error.status,
      payload?.code,
      payload?.details ?? []
    );
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 0);
  }

  return new ApiError('Unexpected request failure', 0);
}
