/**
 * LeaderboardController
 * Fetches the top 10 users ranked by total_points descending.
 */

import { db } from '../config/firebase-config.js';

const usersRef = db.collection('users');

/**
 * GET /api/leaderboard
 * Returns the top 10 users by total_points.
 */
export const getLeaderboard = async (req, res, next) => {
  try {
    const snapshot = await usersRef
      .orderBy('total_points', 'desc')
      .limit(10)
      .get();

    const leaderboard = snapshot.docs.map((doc, index) => {
      const data = doc.data();
      return {
        rank: index + 1,
        uid: doc.id,
        full_name: data.full_name,
        total_points: data.total_points,
      };
    });

    return res.status(200).json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    next(error);
  }
};
