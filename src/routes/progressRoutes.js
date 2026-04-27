/**
 * Progress Routes
 * GET  /api/progress       — Get user's completed modules
 * POST /api/progress/next  — Mark a module as completed (idempotent)
 * POST /api/quiz/submit    — Submit quiz score (with retry logic)
 */

import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getProgress, completeModule, submitQuiz } from '../controllers/ProgressController.js';
import verifyFirebaseToken from '../middleware/verifyFirebaseToken.js';

const router = Router();

/**
 * Middleware to check express-validator results and return 400 on failure.
 */
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validasi gagal.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// All routes in this file require authentication
router.use(verifyFirebaseToken);

// GET progress list
router.get('/progress', getProgress);

// POST complete a module
router.post(
  '/progress/next',
  [
    body('module_id')
      .notEmpty().withMessage('module_id wajib diisi.')
      .isString().withMessage('module_id harus berupa string.'),
  ],
  handleValidation,
  completeModule,
);

// POST submit quiz
router.post(
  '/quiz/submit',
  [
    body('module_id')
      .notEmpty().withMessage('module_id wajib diisi.')
      .isString().withMessage('module_id harus berupa string.'),
    body('score')
      .notEmpty().withMessage('score wajib diisi.')
      .isNumeric().withMessage('score harus berupa angka.')
      .custom((value) => {
        const num = Number(value);
        if (num < 0 || num > 100) {
          throw new Error('score harus dalam rentang 0 hingga 100.');
        }
        return true;
      }),
  ],
  handleValidation,
  submitQuiz,
);

export default router;
