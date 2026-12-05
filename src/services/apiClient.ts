import { env } from '../config/env';
import {
  ApiError,
  extractServerMessage,
  getDefaultErrorMessage,
  mapStatusToErrorCode,
} from './apiError';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  requiresAuth?: boolean;
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 30_000;
const MULTIPART_TIMEOUT_MS = 60_000;

let activeAuthToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setApiAuthToken(token: string | null): void {
  activeAuthToken = token;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = `${env.apiBaseUrl}${normalizedPath}`;

  if (!query) {
    return base;
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params.append(key, String(value));
    }
  }

  const queryString = params.toString();
  return queryString ? `${base}?${queryString}` : base;
}

function isFormDataBody(body: unknown): body is FormData {
  return typeof FormData !== 'undefined' && body instanceof FormData;
}

function parseTextPayload(text: string): unknown {
  if (!text) {
    return undefined;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  const text = await response.text();
  return parseTextPayload(text);
}

function sendMultipartRequest<T>(
  url: string,
  method: HttpMethod,
  formData: FormData,
  headers: Record<string, string>,
  requiresAuth: boolean,
  timeoutMs: number,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.timeout = timeoutMs;

    for (const [key, value] of Object.entries(headers)) {
      if (key.toLowerCase() !== 'content-type') {
        xhr.setRequestHeader(key, value);
      }
    }

    xhr.onload = () => {
      const payload = xhr.status === 204 ? undefined : parseTextPayload(xhr.responseText);

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(payload as T);
        return;
      }

      const code = mapStatusToErrorCode(xhr.status);
      const message = extractServerMessage(payload) ?? getDefaultErrorMessage(code);

      if (xhr.status === 401 && requiresAuth && activeAuthToken) {
        unauthorizedHandler?.();
      }

      reject(
        new ApiError(message, {
          code,
          status: xhr.status,
          details: payload,
        }),
      );
    };

    xhr.ontimeout = () => {
      reject(
        new ApiError(getDefaultErrorMessage('TIMEOUT'), {
          code: 'TIMEOUT',
        }),
      );
    };

    xhr.onerror = () => {
      reject(
        new ApiError(getDefaultErrorMessage('NETWORK_ERROR'), {
          code: 'NETWORK_ERROR',
        }),
      );
    };

    xhr.send(formData);
  });
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    method = 'GET',
    body,
    query,
    headers = {},
    requiresAuth = true,
    timeoutMs,
  } = options;

  const formData = isFormDataBody(body);
  const effectiveTimeout = timeoutMs ?? (formData ? MULTIPART_TIMEOUT_MS : DEFAULT_TIMEOUT_MS);

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  };

  if (!formData && body !== undefined && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (requiresAuth && activeAuthToken) {
    requestHeaders.Authorization = `Bearer ${activeAuthToken}`;
  }

  const url = buildUrl(path, query);

  if (formData) {
    return sendMultipartRequest<T>(
      url,
      method,
      body,
      requestHeaders,
      requiresAuth,
      effectiveTimeout,
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), effectiveTimeout);

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    const payload = await parseResponseBody(response);

    if (!response.ok) {
      const code = mapStatusToErrorCode(response.status);
      const message = extractServerMessage(payload) ?? getDefaultErrorMessage(code);

      if (response.status === 401 && requiresAuth && activeAuthToken) {
        unauthorizedHandler?.();
      }

      throw new ApiError(message, {
        code,
        status: response.status,
        details: payload,
      });
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(getDefaultErrorMessage('TIMEOUT'), {
        code: 'TIMEOUT',
      });
    }

    throw new ApiError(getDefaultErrorMessage('NETWORK_ERROR'), {
      code: 'NETWORK_ERROR',
      details: error,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),

  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'POST', body }),

  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'PATCH', body }),

  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'PUT', body }),

  delete: <T = void>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' }),
};
