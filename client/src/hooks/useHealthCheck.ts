import { useCallback, useEffect, useState } from 'react';
import {
  HealthCheckResponseSchema,
  type HealthCheckResponse,
} from '@cyberrakshak/shared';

export type HealthConnectionState = 'loading' | 'connected' | 'error';

export interface UseHealthCheckResult {
  state: HealthConnectionState;
  data: HealthCheckResponse | null;
  errorMessage: string | null;
  refresh: () => void;
}

function getHealthEndpoint(): string {
  const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim();
  if (configuredBase) {
    return `${configuredBase.replace(/\/+$/, '')}/api/health`;
  }
  return '/api/health';
}

export function useHealthCheck(): UseHealthCheckResult {
  const [state, setState] = useState<HealthConnectionState>('loading');
  const [data, setData] = useState<HealthCheckResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const refresh = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function checkHealth(): Promise<void> {
      setState('loading');
      setErrorMessage(null);

      try {
        const response = await fetch(getHealthEndpoint(), {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`API responded with HTTP ${response.status}`);
        }

        const rawJson: unknown = await response.json();
        const parsed = HealthCheckResponseSchema.safeParse(rawJson);
        if (!parsed.success) {
          throw new Error('Unexpected health-check response schema.');
        }

        if (active) {
          setData(parsed.data);
          setState('connected');
        }
      } catch (err: unknown) {
        if (!active || controller.signal.aborted) {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach CyberRakshak API.';
        setData(null);
        setErrorMessage(message);
        setState('error');
      }
    }

    void checkHealth();

    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt]);

  return { state, data, errorMessage, refresh };
}
