/**
 * Settings read once at start-up. Every value has a working default so the
 * project runs with no .env file.
 */
export const env = {
  PORT: Number(process.env.PORT ?? 8000),
  // The only origin allowed to call the API with cookies (CORS).
  FRONTEND_ORIGIN: process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000',
  // How long a sign-in lasts.
  SESSION_TTL_MS: 1000 * 60 * 60 * 8,
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
} as const;
