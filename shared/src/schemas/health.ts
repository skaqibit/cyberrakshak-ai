import { z } from 'zod';

/**
 * Health check status values exposed by the CyberRakshak API.
 */
export const ServiceStatusSchema = z.enum(['ok', 'degraded']);
export type ServiceStatus = z.infer<typeof ServiceStatusSchema>;

/**
 * Structured payload returned by GET /api/health.
 */
export const HealthCheckResponseSchema = z.object({
  status: ServiceStatusSchema,
  service: z.literal('cyberrakshak-api'),
  version: z.string().min(1),
  environment: z.string().min(1),
  timestamp: z.iso.datetime(),
  uptimeSeconds: z.number().nonnegative(),
  checks: z.object({
    api: z.literal('up'),
    geminiConfigured: z.boolean(),
  }),
});

export type HealthCheckResponse = z.infer<typeof HealthCheckResponseSchema>;

/**
 * Standard API error payload returned by centralized Express error handling.
 */
export const ApiErrorResponseSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
    statusCode: z.number().int().min(400).max(599),
    requestId: z.string().optional(),
    details: z.unknown().optional(),
  }),
});

export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;
