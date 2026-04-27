/**
 * Auth Routes
 * POST /api/auth/verify  — Verify Firebase ID Token & auto-register
 * GET  /api/users/me      — Get authenticated user's profile
 */

import { Router } from 'express';
import { verifyToken, getProfile } from '../controllers/AuthController.js';
import verifyFirebaseToken from '../middleware/verifyFirebaseToken.js';

const router = Router();

// Public — client sends raw ID Token in body
// Mounted at /api/auth → full path: /api/auth/verify
router.post('/verify', verifyToken);

// Protected — requires Bearer token in Authorization header
// Mounted at /api/users → full path: /api/users/me
router.get('/me', verifyFirebaseToken, getProfile);

export default router;
