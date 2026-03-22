import { InjectionToken } from '@angular/core';

declare global {
  interface Window {
    __TASK_TRACKER_API_BASE_URL__?: string;
  }
}

function resolveApiBaseUrl(): string {
  const runtimeValue = typeof window !== 'undefined' ? window.__TASK_TRACKER_API_BASE_URL__ : undefined;
  return runtimeValue ?? '/api';
}

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: resolveApiBaseUrl
});
