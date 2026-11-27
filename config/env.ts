import { z } from 'zod';

// Expo inlines only direct process.env.EXPO_PUBLIC_* references, so list them explicitly.
// An empty value (`KEY=` in .env, or an empty EAS variable) means "not set": pass it through
// `|| undefined`, so an optional key stays optional instead of failing validation at launch —
// an empty optional key crashed a TestFlight build on startup once.
const schema = z.object({
  apiUrl: z.url(),
  // Example of an optional key:
  // sentryDsn: z.url().optional(),
});

export const env = schema.parse({
  apiUrl: process.env.EXPO_PUBLIC_API_URL || undefined,
  // sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN || undefined,
});
