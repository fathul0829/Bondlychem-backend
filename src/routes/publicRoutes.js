/**
 * Public Routes
 * GET /api/leaderboard — Top 10 users by points
 * GET /api/molecules   — All molecule reference data
 */

import { Router } from 'express';
import { getLeaderboard } from '../controllers/LeaderboardController.js';
import { getMolecules } from '../controllers/MoleculesController.js';

const router = Router();

router.get('/leaderboard', getLeaderboard);
router.get('/molecules', getMolecules);

export default router;
