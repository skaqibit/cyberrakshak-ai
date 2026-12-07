import type { NextFunction, Request, Response } from 'express';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ZodError, z } from 'zod';
import {
  AppError,
  errorHandler,
  notFoundHandler,
  requestIdMiddleware,
} from '../middleware/errorHandler.js';

function createMockResponse() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: unknown;

  const res = {
    locals: {} as Record<string, unknown>,
    headersSent: false,
    setHeader(name: string, value: string) {
      headers[name] = value;
    },
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: unknown) {
      body = payload;
      return this;
    },
  };

  return {
    res: res as unknown as Response,
    getHeaders: () => headers,
    getStatus: () => statusCode,
    getBody: () => body,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('errorHandler and requestIdMiddleware', () => {
  it('preserves safe incoming X-Request-Id and replaces unsafe ones', () => {
    const next = vi.fn() as unknown as NextFunction;

    const validReq = {
      header: () => 'req_valid-1234',
    } as unknown as Request;
    const validMock = createMockResponse();
    requestIdMiddleware(validReq, validMock.res, next);
    expect(validMock.res.locals.requestId).toBe('req_valid-1234');
    expect(validMock.getHeaders()['X-Request-Id']).toBe('req_valid-1234');

    const unsafeReq = {
      header: () => 'bad id\r\ninjected',
    } as unknown as Request;
    const unsafeMock = createMockResponse();
    requestIdMiddleware(unsafeReq, unsafeMock.res, next);
    expect(typeof unsafeMock.res.locals.requestId).toBe('string');
    expect(unsafeMock.res.locals.requestId).not.toContain('bad id');
    expect(unsafeMock.res.locals.requestId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
  });

  it('redacts non-exposed AppError details and formats exposed AppError cleanly', () => {
    const next = vi.fn() as unknown as NextFunction;

    const hiddenMock = createMockResponse();
    hiddenMock.res.locals.requestId = 'req-hidden-1';
    errorHandler(
      new AppError({
        statusCode: 500,
        code: 'INTERNAL_FAILURE',
        message: 'Sensitive internal DB connection string',
        expose: false,
        details: { host: 'internal' },
      }),
      {} as Request,
      hiddenMock.res,
      next
    );
    expect(hiddenMock.getStatus()).toBe(500);
    expect(hiddenMock.getBody()).toEqual({
      error: {
        code: 'INTERNAL_FAILURE',
        message: 'An unexpected server error occurred.',
        statusCode: 500,
        requestId: 'req-hidden-1',
      },
    });

    const exposedMock = createMockResponse();
    exposedMock.res.locals.requestId = 'req-exposed-1';
    errorHandler(
      new AppError({
        statusCode: 400,
        code: 'BAD_INPUT',
        message: 'Public validation notice',
        expose: true,
        details: { field: 'url' },
      }),
      {} as Request,
      exposedMock.res,
      next
    );
    expect(exposedMock.getStatus()).toBe(400);
    expect(exposedMock.getBody()).toEqual({
      error: {
        code: 'BAD_INPUT',
        message: 'Public validation notice',
        statusCode: 400,
        requestId: 'req-exposed-1',
        details: { field: 'url' },
      },
    });
  });

  it('maps ZodError, SyntaxError, payload-too-large errors, and 404 forwarding consistently', () => {
    const next = vi.fn() as unknown as NextFunction;

    const parsed = z.object({ url: z.string().min(1) }).safeParse({ url: '' });
    expect(parsed.success).toBe(false);
    const zodErr = parsed.success ? new ZodError([]) : parsed.error;

    const zodMock = createMockResponse();
    errorHandler(zodErr, {} as Request, zodMock.res, next);
    expect(zodMock.getStatus()).toBe(400);
    expect(zodMock.getBody()).toMatchObject({
      error: {
        code: 'VALIDATION_ERROR',
        statusCode: 400,
      },
    });

    const syntaxErr = Object.assign(new SyntaxError('Unexpected token'), {
      status: 400,
    });
    const syntaxMock = createMockResponse();
    errorHandler(syntaxErr, {} as Request, syntaxMock.res, next);
    expect(syntaxMock.getStatus()).toBe(400);
    expect(syntaxMock.getBody()).toMatchObject({
      error: { code: 'INVALID_JSON', statusCode: 400 },
    });

    const tooLargeErr = Object.assign(new Error('Entity too large'), {
      type: 'entity.too.large',
    });
    const largeMock = createMockResponse();
    errorHandler(tooLargeErr, {} as Request, largeMock.res, next);
    expect(largeMock.getStatus()).toBe(413);
    expect(largeMock.getBody()).toMatchObject({
      error: { code: 'PAYLOAD_TOO_LARGE', statusCode: 413 },
    });

    const notFoundNext = vi.fn();
    notFoundHandler(
      { method: 'POST', path: '/api/unknown' } as Request,
      {} as Response,
      notFoundNext as unknown as NextFunction
    );
    expect(notFoundNext).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        code: 'NOT_FOUND',
      })
    );
  });

  it('redacts synthetic API-key and query key patterns from non-production error logs', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const next = vi.fn() as unknown as NextFunction;
    const mock = createMockResponse();

    const syntheticBearer = ['AIza', 'DummyTestToken0001'].join('');
    const syntheticQuery = ['key=', 'dummy_secret_value'].join('');

    errorHandler(
      new Error(`Upstream error for ${syntheticBearer} and ${syntheticQuery}`),
      {} as Request,
      mock.res,
      next
    );

    expect(mock.getStatus()).toBe(500);
    expect(JSON.stringify(mock.getBody())).not.toContain(syntheticBearer);
    expect(JSON.stringify(mock.getBody())).not.toContain('dummy_secret_value');
    expect(errorSpy).toHaveBeenCalledTimes(1);
    const logged = String(errorSpy.mock.calls[0]?.[0]);
    expect(logged).toContain('[REDACTED]');
    expect(logged).not.toContain(syntheticBearer);
    expect(logged).not.toContain('dummy_secret_value');
  });

  it('logs Error name without message/stack in production and handles non-Error values separately', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const next = vi.fn() as unknown as NextFunction;
    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    try {
      const errMock = createMockResponse();
      const hiddenDetail = 'Sensitive internal secret detail must not leak';
      errorHandler(
        new TypeError(hiddenDetail),
        {} as Request,
        errMock.res,
        next
      );

      expect(errMock.getStatus()).toBe(500);
      expect(JSON.stringify(errMock.getBody())).not.toContain(hiddenDetail);
      expect(errorSpy).toHaveBeenNthCalledWith(
        1,
        '[cyberrakshak-api] Unhandled error (TypeError)'
      );
      expect(String(errorSpy.mock.calls[0]?.[0])).not.toContain(hiddenDetail);
      expect(String(errorSpy.mock.calls[0]?.[0])).not.toContain(
        'non-error failure'
      );

      const nonErrMock = createMockResponse();
      errorHandler('raw string throw', {} as Request, nonErrMock.res, next);
      expect(nonErrMock.getStatus()).toBe(500);
      expect(errorSpy).toHaveBeenNthCalledWith(
        2,
        '[cyberrakshak-api] Unhandled non-error failure'
      );
    } finally {
      process.env.NODE_ENV = originalNodeEnv;
    }
  });
});
