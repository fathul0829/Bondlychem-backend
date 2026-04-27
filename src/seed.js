/**
 * Bondlychem Seed Script
 * Populates Firestore with initial modules and molecules data.
 *
 * Usage: npm run seed
 */

import { db } from './config/firebase-config.js';

// ─── MODULES DATA ────────────────────────────────────────
const modulesData = [
  { title: 'Aturan Oktet', type: 'materi', point_reward: 10 },
  { title: 'Simbol Titik Lewis', type: 'materi', point_reward: 10 },
  { title: 'Ikatan Ionik', type: 'quiz', point_reward: 20 },
  { title: 'Ikatan Kovalen', type: 'quiz', point_reward: 20 },
  { title: 'Geometri Molekul', type: 'materi', point_reward: 10 },
  { title: 'Momen Dipol', type: 'evaluasi', point_reward: 30 },
];

// ─── MOLECULES DATA ──────────────────────────────────────
const moleculesData = [
  { formula: 'H2O', name: 'Air', molar_mass: 18.02, geometry: 'Bengkok', polarity: 'Polar' },
  { formula: 'CO2', name: 'Karbon Dioksida', molar_mass: 44.01, geometry: 'Linear', polarity: 'Nonpolar' },
  { formula: 'CH4', name: 'Metana', molar_mass: 16.04, geometry: 'Tetrahedral', polarity: 'Nonpolar' },
  { formula: 'NH3', name: 'Amonia', molar_mass: 17.03, geometry: 'Piramida Trigonal', polarity: 'Polar' },
  { formula: 'SO2', name: 'Sulfur Dioksida', molar_mass: 64.07, geometry: 'Bengkok', polarity: 'Polar' },
];

/**
 * Seeds a Firestore collection with the given data array.
 * Uses batch writes for atomicity and performance.
 */
async function seedCollection(collectionName, dataArray) {
  const batch = db.batch();
  const collectionRef = db.collection(collectionName);

  for (const item of dataArray) {
    const docRef = collectionRef.doc(); // Auto-generated ID
    batch.set(docRef, {
      ...item,
      created_at: new Date().toISOString(),
    });
  }

  await batch.commit();
  console.log(`✅ Seeded ${dataArray.length} documents into "${collectionName}".`);
}

/**
 * Main seed runner.
 * Clears existing data before re-seeding to ensure idempotency.
 */
async function main() {
  console.log('\n🌱 Bondlychem Seed Script');
  console.log('========================\n');

  try {
    // Clear existing data first
    for (const collection of ['modules', 'molecules']) {
      const snapshot = await db.collection(collection).get();
      if (!snapshot.empty) {
        const batch = db.batch();
        snapshot.docs.forEach((doc) => batch.delete(doc.ref));
        await batch.commit();
        console.log(`🗑️  Cleared ${snapshot.size} existing documents from "${collection}".`);
      }
    }

    // Seed fresh data
    await seedCollection('modules', modulesData);
    await seedCollection('molecules', moleculesData);

    console.log('\n🎉 Seeding complete!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

main();
