import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from '@/config/env';
import { csrfProtection } from '@/middleware/csrf.middleware';
import { tokenFlowLogger } from '@/middleware/token-flow-logger.middleware';
import { errorHandler, notFoundHandler } from '@/middleware/error.middleware';
import { apiRouter } from '@/routes';

/**
 * The Express app. Middleware runs top to bottom for every request.
 */
export const app = express();

// 1. GLOBAL middleware — every request passes through these, in this order.
app.use(cors({ origin: env.FRONTEND_ORIGIN, credentials: true })); // let the frontend call us with cookies
app.use(express.json()); // JSON body → req.body
app.use(cookieParser()); // Cookie header → req.cookies
if (!env.IS_PRODUCTION) app.use(tokenFlowLogger); // learning aid: logs each request's tokens
app.use(csrfProtection); // POST/PATCH/DELETE need the x-csrf-token header

// 2. ROUTES — each route then runs its own chain (see tasks.routes.ts).
app.use('/api', apiRouter);

// 3. LAST — nothing matched → 404; anything thrown above → error reply.
app.use(notFoundHandler);
app.use(errorHandler);
