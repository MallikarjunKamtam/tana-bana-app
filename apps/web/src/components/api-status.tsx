'use client';

import { healthResponseSchema } from '@app/shared';
import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

type State = 'checking' | 'ok' | 'down';

const LABEL: Record<State, string> = {
  checking: 'Checking the API',
  ok: 'API is up',
  down: 'API is not reachable',
};

const DOT: Record<State, string> = {
  checking: 'bg-zinc-400',
  ok: 'bg-emerald-500',
  down: 'bg-red-500',
};

export function ApiStatus() {
  const [state, setState] = useState<State>('checking');

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/health`, { signal: controller.signal })
      .then((response) => response.json())
      .then((body: unknown) => {
        const parsed = healthResponseSchema.safeParse(body);
        setState(parsed.success && parsed.data.status === 'ok' ? 'ok' : 'down');
      })
      .catch(() => {
        if (!controller.signal.aborted) setState('down');
      });
    return () => controller.abort();
  }, []);

  return (
    <p
      role="status"
      className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1 text-sm dark:border-zinc-800"
    >
      <span aria-hidden className={`size-2 rounded-full ${DOT[state]}`} />
      {LABEL[state]}
    </p>
  );
}
