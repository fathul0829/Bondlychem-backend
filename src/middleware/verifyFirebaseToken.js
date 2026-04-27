/**
 * Firebase Token Verification Middleware
 * Extracts Bearer token from Authorization header, verifies it via
 * Firebase Admin Auth, and attaches decoded user info to req.user.
 */

import { auth } from '../config/firebase-config.js';

const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Akses ditolak. Token tidak ditemukan.',
      });
    }

    const idToken = authHeader.split('Bearer ')[1];
    const decodedToken = await auth.verifyIdToken(idToken);

    // Attach decoded user payload to request object
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || null,
    };

    next();
  } catch (error) {
    console.error('Token verification failed:', error.message);

    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        success: false,
        message: 'Token sudah kedaluwarsa. Silakan login ulang.',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Token tidak valid.',
    });
  }
};

export default verifyFirebaseToken;
