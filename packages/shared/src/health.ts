import { z } from 'zod';

/** Shape of every health check answer. Used by the API and the web app. */
export const healthResponseSchema = z.object({
  status: z.enum(['ok', 'down']),
  service: z.string(),
  time: z.string(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
