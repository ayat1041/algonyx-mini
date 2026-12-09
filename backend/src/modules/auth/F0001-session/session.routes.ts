import { Router } from 'express';
import { isAuthenticated } from '@/middleware/authentication.middleware';
import { validateRequest } from '@/middleware/validation.middleware';
import { SignInPayloadValidationSchema } from '@/contracts/auth/F0001-session/sign-in.types';
import { signInController } from './controllers/sign-in.controller';
import { signOutController } from './controllers/sign-out.controller';
import { sessionInfoController } from './controllers/session-info.controller';

/** Mounted at /api/auth/v1 (see src/routes.ts). */
const router = Router();

// Public: no isAuthenticated — you are not signed in yet.
router.post('/sign-in', validateRequest(SignInPayloadValidationSchema), signInController);

// Any signed-in user. No hasPermission: every role may see its own session.
router.post('/sign-out', isAuthenticated(), signOutController);
router.get('/session-info', isAuthenticated(), sessionInfoController);

export default router;
