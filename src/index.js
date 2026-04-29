/**
 * Bondlychem Backend — Main Entry Point
 *
 * Express server with:
 * - CORS (whitelist via ALLOWED_ORIGIN env)
 * - Rate limiting (global + strict for /auth)
 * - JSON body parsing
 * - Modular route mounting
 * - Global error handler
 */

import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Load env before anything else
dotenv.config();

import authRoutes from './routes/authRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3000;

// ─── CORS ────────────────────────────────────────────────
const allowedOrigins = process.env.ALLOWED_ORIGIN
  ? process.env.ALLOWED_ORIGIN.split(',').map((o) => o.trim())
  : [];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, Postman, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Tidak diizinkan oleh CORS.'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
);

// ─── RATE LIMITING ───────────────────────────────────────
// Global: 100 requests per 15 minutes
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak permintaan. Coba lagi dalam 15 menit.',
  },
});

// Strict: 10 requests per minute for auth endpoints
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak percobaan login. Coba lagi dalam 1 menit.',
  },
});

app.use(globalLimiter);

// ─── BODY PARSING ────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── HEALTH CHECK ────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: '🧪 Bondlychem API is running.',
    version: '1.0.0',
  });
});

app.get('/api', (_req, res) => {
  res.json({
    success: true,
    message: '🧪 Bondlychem API v1.0.0',
    endpoints: {
      auth: 'POST /api/auth/verify',
      profile: 'GET /api/users/me',
      progress: 'GET /api/progress',
      completeModule: 'POST /api/progress/next',
      submitQuiz: 'POST /api/quiz/submit',
      leaderboard: 'GET /api/leaderboard',
      molecules: 'GET /api/molecules',
    },
  });
});

// ─── ROUTES ──────────────────────────────────────────────
app.use('/api/auth',  authLimiter, authRoutes);
app.use('/api/users', authRoutes);
app.use('/api', publicRoutes);     // ← public SEBELUM progress
app.use('/api', progressRoutes);   // ← progress SETELAH public

// ─── 404 HANDLER ─────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan.',
  });
});

// ─── GLOBAL ERROR HANDLER ────────────────────────────────
app.use(errorHandler);

// ─── START SERVER ────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Bondlychem API running on port ${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Health check: http://localhost:${PORT}/\n`);
});

export default app;
