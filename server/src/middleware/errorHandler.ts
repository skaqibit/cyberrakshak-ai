import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import type { ApiErrorResponse } from '@cyberrakshak/shared';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly expose: boolean;
  public readonly details?: unknown;

  constructor(options: {
    statusCode: number;
    code: string;
    message: string;
    expose?: boolean;
    details?: unknown;
  }) {
    super(options.message);
    this.name = 'AppError';
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.expose = options.expose ?? options.statusCode < 500;
    if (options.details !== undefined) {
      this.details = options.details;
    }
  }
}

const SAFE_REQUEST_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

/**
 * Attaches a request correlation ID to req.locals and X-Request-Id header.
 */
export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const incoming = req.header('x-request-id');
  const requestId =
    incoming && SAFE_REQUEST_ID_RE.test(incoming)
      ? incoming
      : crypto.randomUUID();
  res.locals.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
}

/**
 * Forwards unmatched routes to the centralized error handler.
 */
export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  next(
    new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
      expose: true,
    })
  );
}

function isMalformedJsonError(err: unknown): err is SyntaxError {
  return (
    err instanceof SyntaxError &&
    'status' in err &&
    err.status === 400
  );
}

function isPayloadTooLargeError(err: unknown): boolean {
  return (
    err instanceof Error &&
    (('status' in err && err.status === 413) ||
      ('type' in err && err.type === 'entity.too.large'))
  );
}

/**
 * Centralized Express 5 error handler returning consistent JSON errors
 * without exposing internal stack traces to callers.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  const requestId =
    typeof res.locals.requestId === 'string' ? res.locals.requestId : undefined;

  let statusCode = 500;
  let code = 'INTERNAL_SERVER_ERROR';
  let message = 'An unexpected server error occurred.';
  let details: unknown;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.expose ? err.message : 'An unexpected server error occurred.';
    if (err.expose && err.details !== undefined) {
      details = err.details;
    }
  } else if (err instanceof ZodError) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Request validation failed.';
    details = err.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
  } else if (isMalformedJsonError(err)) {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Malformed JSON request body.';
  } else if (isPayloadTooLargeError(err)) {
    statusCode = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'Request payload exceeds the maximum allowed upload size.';
  } else if (err instanceof Error) {
    if (process.env.NODE_ENV !== 'production') {
      const sanitizedMessage = err.message.replace(
        /(AIza[0-9A-Za-z_-]{10,}|key=[^\s&]+)/gi,
        '[REDACTED]'
      );
      console.error(
        `[cyberrakshak-api] Unhandled error (${err.name}): ${sanitizedMessage}`
      );
    } else {
      console.error(`[cyberrakshak-api] Unhandled error (${err.name})`);
    }
  } else {
    console.error('[cyberrakshak-api] Unhandled non-error failure');
  }

  const payload: ApiErrorResponse = {
    error: {
      code,
      message,
      statusCode,
      ...(requestId !== undefined ? { requestId } : {}),
      ...(details !== undefined ? { details } : {}),
    },
  };

  res.status(statusCode).json(payload);
}
