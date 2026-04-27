/**
 * AuthController
 * Handles token verification and user profile retrieval.
 */

import { db, auth } from '../config/firebase-config.js';

const usersRef = db.collection('users');

/**
 * POST /api/auth/verify
 * Verifies Firebase ID Token. Creates a new user document if first-time login.
 * Returns user profile data.
 */
export const verifyToken = async (req, res, next) => {
  try {
    const { idToken } = req.body;

    if (!idToken || typeof idToken !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'ID Token wajib disertakan dan harus berupa string.',
      });
    }

    // Verify the token via Firebase Admin
    const decodedToken = await auth.verifyIdToken(idToken);
    const { uid, email, name } = decodedToken;

    // Check if user already exists in Firestore
    const userDoc = await usersRef.doc(uid).get();

    if (userDoc.exists) {
      // Existing user — return profile
      const userData = userDoc.data();
      return res.status(200).json({
        success: true,
        message: 'Login berhasil.',
        data: {
          uid,
          full_name: userData.full_name,
          email: userData.email,
          total_points: userData.total_points,
        },
      });
    }

    // New user — create document
    const newUser = {
      full_name: name || email?.split('@')[0] || 'User',
      email: email || '',
      total_points: 0,
      created_at: new Date().toISOString(),
    };

    await usersRef.doc(uid).set(newUser);

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil. Akun baru telah dibuat.',
      data: {
        uid,
        full_name: newUser.full_name,
        email: newUser.email,
        total_points: newUser.total_points,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/me
 * Returns the authenticated user's profile data.
 * Requires verifyFirebaseToken middleware.
 */
export const getProfile = async (req, res, next) => {
  try {
    const { uid } = req.user;

    const userDoc = await usersRef.doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Profil pengguna tidak ditemukan.',
      });
    }

    const userData = userDoc.data();

    return res.status(200).json({
      success: true,
      data: {
        uid,
        full_name: userData.full_name,
        email: userData.email,
        total_points: userData.total_points,
      },
    });
  } catch (error) {
    next(error);
  }
};
