/**
 * ProgressController
 * Handles module completion tracking, quiz submissions, and gamification logic.
 * Implements idempotency for duplicate progress entries and retry logic for quizzes.
 */

import { db } from '../config/firebase-config.js';
import { FieldValue } from 'firebase-admin/firestore';

const usersRef = db.collection('users');
const modulesRef = db.collection('modules');
const progressRef = db.collection('user_progress');

/**
 * GET /api/progress
 * Returns all completed modules for the authenticated user.
 */
export const getProgress = async (req, res, next) => {
  try {
    const { uid } = req.user;

    const snapshot = await progressRef
      .where('uid', '=', uid)
      .orderBy('completed_at', 'desc')
      .get();

    const progress = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        module_id: data.module_id,
        type: data.type,
        completed_at: data.completed_at,
        ...(data.score !== undefined && { score: data.score }),
      };
    });

    return res.status(200).json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/progress/next
 * Records completion of a materi/evaluasi module.
 * Idempotent: if already completed, returns success without adding points again.
 */
export const completeModule = async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { module_id } = req.body;

    // --- Input Validation ---
    if (!module_id || typeof module_id !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'module_id wajib diisi dan harus berupa string.',
      });
    }

    // --- Verify module exists ---
    const moduleDoc = await modulesRef.doc(module_id).get();
    if (!moduleDoc.exists) {
      return res.status(404).json({
        success: false,
        message: `Modul dengan ID "${module_id}" tidak ditemukan.`,
      });
    }

    const moduleData = moduleDoc.data();

    // --- Idempotency check: has this user already completed this module? ---
    const existingSnapshot = await progressRef
      .where('uid', '=', uid)
      .where('module_id', '=', module_id)
      .limit(1)
      .get();

    if (!existingSnapshot.empty) {
      // Already completed — return success without modifying anything
      return res.status(200).json({
        success: true,
        message: 'Modul ini sudah pernah diselesaikan sebelumnya.',
        data: { already_completed: true },
      });
    }

    // --- Record new progress and award points ---
    const progressEntry = {
      uid,
      module_id,
      type: moduleData.type,
      completed_at: new Date().toISOString(),
    };

    await progressRef.add(progressEntry);

    // Award points from module's point_reward
    const pointsToAdd = moduleData.point_reward || 0;
    if (pointsToAdd > 0) {
      await usersRef.doc(uid).update({
        total_points: FieldValue.increment(pointsToAdd),
      });
    }

    return res.status(201).json({
      success: true,
      message: `Modul "${moduleData.title}" berhasil diselesaikan. +${pointsToAdd} poin.`,
      data: {
        module_id,
        points_awarded: pointsToAdd,
        already_completed: false,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/quiz/submit
 * Submits a quiz score with retry logic:
 * - First attempt: records score; awards points if score >= 70.
 * - Retry: updates score only if new score > old score. Never awards points again.
 */
export const submitQuiz = async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { module_id, score } = req.body;

    // --- Input Validation ---
    if (!module_id || typeof module_id !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'module_id wajib diisi dan harus berupa string.',
      });
    }

    if (score === undefined || score === null || typeof score !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'score wajib diisi dan harus berupa angka.',
      });
    }

    if (score < 0 || score > 100) {
      return res.status(400).json({
        success: false,
        message: 'score harus dalam rentang 0 hingga 100.',
      });
    }

    // --- Verify module exists ---
    const moduleDoc = await modulesRef.doc(module_id).get();
    if (!moduleDoc.exists) {
      return res.status(404).json({
        success: false,
        message: `Modul dengan ID "${module_id}" tidak ditemukan.`,
      });
    }

    const moduleData = moduleDoc.data();

    // --- Check for existing submission ---
    const existingSnapshot = await progressRef
      .where('uid', '=', uid)
      .where('module_id', '=', module_id)
      .limit(1)
      .get();

    if (!existingSnapshot.empty) {
      // RETRY LOGIC
      const existingDoc = existingSnapshot.docs[0];
      const existingData = existingDoc.data();
      const oldScore = existingData.score || 0;

      if (score > oldScore) {
        // New score is higher — update the record
        await existingDoc.ref.update({
          score,
          completed_at: new Date().toISOString(),
        });

        return res.status(200).json({
          success: true,
          message: `Skor diperbarui dari ${oldScore} ke ${score}. Poin tidak ditambahkan lagi.`,
          data: {
            module_id,
            old_score: oldScore,
            new_score: score,
            score_updated: true,
            points_awarded: 0,
          },
        });
      }

      // New score is lower or equal — keep old record
      return res.status(200).json({
        success: true,
        message: `Skor baru (${score}) tidak lebih tinggi dari skor sebelumnya (${oldScore}). Tidak ada perubahan.`,
        data: {
          module_id,
          old_score: oldScore,
          new_score: score,
          score_updated: false,
          points_awarded: 0,
        },
      });
    }

    // --- First-time submission ---
    const progressEntry = {
      uid,
      module_id,
      type: moduleData.type,
      score,
      completed_at: new Date().toISOString(),
    };

    await progressRef.add(progressEntry);

    // Award points only on first submission and only if score >= 70
    let pointsAwarded = 0;
    if (score >= 70) {
      pointsAwarded = moduleData.point_reward || 0;
      if (pointsAwarded > 0) {
        await usersRef.doc(uid).update({
          total_points: FieldValue.increment(pointsAwarded),
        });
      }
    }

    return res.status(201).json({
      success: true,
      message: score >= 70
        ? `Kuis berhasil diselesaikan dengan skor ${score}. +${pointsAwarded} poin.`
        : `Kuis diselesaikan dengan skor ${score}. Skor minimum untuk mendapat poin adalah 70.`,
      data: {
        module_id,
        score,
        points_awarded: pointsAwarded,
        passed: score >= 70,
      },
    });
  } catch (error) {
    next(error);
  }
};
