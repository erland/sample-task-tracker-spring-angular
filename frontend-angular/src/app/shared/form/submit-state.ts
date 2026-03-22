import { signal, WritableSignal } from '@angular/core';

export type SubmitState = {
  submitting: WritableSignal<boolean>;
  error: WritableSignal<string | null>;
  success: WritableSignal<string | null>;
  setError: (message: string | null) => void;
  setSuccess: (message: string | null) => void;
  reset: () => void;
  submit: <T>(work: () => Promise<T>, successMessage?: string) => Promise<T | null>;
};

export function createSubmitState(): SubmitState {
  const submitting = signal(false);
  const error = signal<string | null>(null);
  const success = signal<string | null>(null);

  async function submit<T>(work: () => Promise<T>, successMessage?: string): Promise<T | null> {
    submitting.set(true);
    error.set(null);
    success.set(null);

    try {
      const result = await work();
      if (successMessage) {
        success.set(successMessage);
      }
      return result;
    } catch (err) {
      error.set(err instanceof Error ? err.message : 'The request could not be completed.');
      return null;
    } finally {
      submitting.set(false);
    }
  }

  return {
    submitting,
    error,
    success,
    setError: (message) => error.set(message),
    setSuccess: (message) => success.set(message),
    reset: () => {
      submitting.set(false);
      error.set(null);
      success.set(null);
    },
    submit
  };
}
