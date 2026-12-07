import { useCallback, useEffect, useState } from 'react';
import type { HealthCheckResponse } from '@cyberrakshak/shared';
import { fetchHealthStatus } from '../services/api';

export type HealthConnectionState = 'loading' | 'connected' | 'error';

export interface UseHealthCheckResult {
  state: HealthConnectionState;
  data: HealthCheckResponse | null;
  errorMessage: string | null;
  refresh: () => void;
}

/**
 * Checks `/api/health` on mount and on manual re-checks, aborting stale requests cleanly.
 */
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
        const healthData = await fetchHealthStatus(controller.signal);
        if (active && !controller.signal.aborted) {
          setData(healthData);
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
