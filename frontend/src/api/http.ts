import { apiBaseUrl } from './config'

type ErrorPayload = {
  code?: string
  message?: string
  details?: string[]
}

function toUserMessage(payload: ErrorPayload | null, status: number) {
  if (!payload) {
    return `Request failed with status ${status}`
  }
  if (payload.details?.length) {
    return `${payload.message ?? 'Request validation failed'}: ${payload.details.join('; ')}`
  }
  return payload.message ?? `Request failed with status ${status}`
}

export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly details: string[]

  constructor(message: string, status: number, code?: string, details: string[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

async function parseJson<T>(response: Response): Promise<T> {
  return response.json() as Promise<T>
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
    ...init,
  })

  if (!response.ok) {
    let payload: ErrorPayload | null = null
    try {
      payload = await parseJson<ErrorPayload>(response)
    } catch {
      payload = null
    }
    throw new ApiError(toUserMessage(payload, response.status), response.status, payload?.code, payload?.details ?? [])
  }

  if (response.status === 204) {
    return undefined as T
  }

  return parseJson<T>(response)
}

export function getJson<T>(path: string): Promise<T> {
  return request<T>(path)
}

export function postJson<TResponse, TRequest>(path: string, body: TRequest): Promise<TResponse> {
  return request<TResponse>(path, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function putJson<TResponse, TRequest>(path: string, body: TRequest): Promise<TResponse> {
  return request<TResponse>(path, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function deleteJson(path: string): Promise<void> {
  return request<void>(path, {
    method: 'DELETE',
  })
}
