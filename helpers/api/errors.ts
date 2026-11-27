import { isAxiosError } from 'axios';

/** The default NestJS error body. Adjust here if the backend wraps errors differently. */
type ErrorBody = {
  statusCode?: number;
  message?: string | string[];
  error?: string;
  /** A machine-readable code, if the backend sends one. */
  code?: string;
};

/**
 * The single API error type. Keeps no reference to the axios error: its config holds tokens
 * and request bodies.
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    /** The raw error body, e.g. per-field validation errors. Shape varies by endpoint. */
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isNetwork() {
    return this.code === 'NETWORK';
  }

  get isClientError() {
    return this.status >= 400 && this.status < 500;
  }

  static fromUnknown(error: unknown): ApiError {
    if (error instanceof ApiError) return error;
    // Not an HTTP response: a cancelled request, a dropped connection, or a bug / storage
    // failure that must not be reported to the user as "no connection".
    if (!isAxiosError(error)) return new ApiError(0, 'UNKNOWN', 'Unexpected error');
    if (error.code === 'ERR_CANCELED') return new ApiError(0, 'CANCELED', 'Request cancelled');
    if (!error.response) return new ApiError(0, 'NETWORK', 'Network error');
    const { status, data } = error.response;
    const body = (typeof data === 'object' && data ? data : {}) as ErrorBody;
    const raw = body.message ?? body.error;
    const message = Array.isArray(raw) ? raw.join(', ') : (raw ?? `Request failed (${status})`);
    return new ApiError(status, body.code ?? `HTTP_${status}`, message, data);
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;
