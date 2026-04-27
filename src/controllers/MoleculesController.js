/**
 * MoleculesController
 * Provides read access to the molecules reference data collection.
 */

import { db } from '../config/firebase-config.js';

const moleculesRef = db.collection('molecules');

/**
 * GET /api/molecules
 * Returns all molecule documents.
 */
export const getMolecules = async (req, res, next) => {
  try {
    const snapshot = await moleculesRef.get();

    const molecules = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.status(200).json({
      success: true,
      data: molecules,
    });
  } catch (error) {
    next(error);
  }
};
