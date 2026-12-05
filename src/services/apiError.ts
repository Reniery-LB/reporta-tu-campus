export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VALIDATION_ERROR'
  | 'SERVER_ERROR'
  | 'UNKNOWN_ERROR';

export interface ApiErrorOptions {
  code: ApiErrorCode;
  status?: number;
  details?: unknown;
}

export class ApiError extends Error {
  public readonly code: ApiErrorCode;
  public readonly status?: number;
  public readonly details?: unknown;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = 'ApiError';
    this.code = options.code;
    this.status = options.status;
    this.details = options.details;
  }

  get isNetworkError(): boolean {
    return this.code === 'NETWORK_ERROR' || this.code === 'TIMEOUT';
  }

  get isAuthError(): boolean {
    return this.code === 'UNAUTHORIZED';
  }
}

export function mapStatusToErrorCode(status: number): ApiErrorCode {
  if (status === 401) {
    return 'UNAUTHORIZED';
  }
  if (status === 403) {
    return 'FORBIDDEN';
  }
  if (status === 404) {
    return 'NOT_FOUND';
  }
  if (status === 409) {
    return 'CONFLICT';
  }
  if (status === 400 || status === 422) {
    return 'VALIDATION_ERROR';
  }
  if (status >= 500) {
    return 'SERVER_ERROR';
  }
  return 'UNKNOWN_ERROR';
}

export function getDefaultErrorMessage(code: ApiErrorCode): string {
  switch (code) {
    case 'NETWORK_ERROR':
      return 'No pudimos conectar con el servidor. Revisa tu conexión a internet o la URL del backend.';
    case 'TIMEOUT':
      return 'El servidor tardó demasiado en responder. Inténtalo nuevamente en unos segundos.';
    case 'UNAUTHORIZED':
      return 'Tu sesión expiró o las credenciales son incorrectas.';
    case 'FORBIDDEN':
      return 'No tienes permisos para realizar esta acción.';
    case 'NOT_FOUND':
      return 'No encontramos el recurso solicitado.';
    case 'CONFLICT':
      return 'Ya existe un registro con los datos ingresados.';
    case 'VALIDATION_ERROR':
      return 'Algunos datos no son válidos. Revisa el formulario e inténtalo de nuevo.';
    case 'SERVER_ERROR':
      return 'Ocurrió un problema en el servidor. Inténtalo más tarde.';
    default:
      return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
  }
}

export function extractServerMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const record = payload as Record<string, unknown>;

  if (typeof record.message === 'string' && record.message.trim()) {
    return record.message.trim();
  }

  if (Array.isArray(record.message)) {
    const first = record.message.find((item) => typeof item === 'string' && item.trim());
    if (typeof first === 'string') {
      return first.trim();
    }
  }

  if (typeof record.error === 'string' && record.error.trim()) {
    return record.error.trim();
  }

  if (Array.isArray(record.errors) && record.errors.length > 0) {
    const first = record.errors[0];
    if (typeof first === 'string' && first.trim()) {
      return first.trim();
    }
    if (first && typeof first === 'object' && 'message' in first) {
      const msg = (first as { message?: unknown }).message;
      if (typeof msg === 'string' && msg.trim()) {
        return msg.trim();
      }
    }
  }

  return null;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return getDefaultErrorMessage('UNKNOWN_ERROR');
}
