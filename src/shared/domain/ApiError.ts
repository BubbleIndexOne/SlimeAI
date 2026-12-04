// src/shared/domain/ApiError.ts
// Isolated ApiError class — never co-located with other classes.

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly details: string | string[] | undefined;
  public readonly code: string | undefined;

  constructor(
    statusCode: number,
    message: string | string[],
    details?: string | string[],
    code?: string,
  ) {
    const resolvedMessage = Array.isArray(message) ? message.join(', ') : message;
    super(resolvedMessage);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
    this.code = code;
  }

  public isUnauthorized(): boolean {
    return this.statusCode === 401;
  }

  public isForbidden(): boolean {
    return this.statusCode === 403;
  }

  public isNotFound(): boolean {
    return this.statusCode === 404;
  }

  public isConflict(): boolean {
    return this.statusCode === 409;
  }

  public isValidationError(): boolean {
    return this.statusCode === 400;
  }

  public isUpstreamAuthError(): boolean {
    return (
      this.code === 'UPSTREAM_PROVIDER_AUTH_ERROR' ||
      (this.statusCode === 502 && this.message.toLowerCase().includes('api key'))
    );
  }

  public isServerError(): boolean {
    return this.statusCode >= 500;
  }
}
