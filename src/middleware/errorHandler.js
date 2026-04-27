/**
 * Global Error Handler Middleware
 * Catches all unhandled errors and returns a standardized JSON response.
 */

const errorHandler = (err, req, res, _next) => {
  console.error('🔥 Unhandled Error:', err.stack || err.message);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi kesalahan internal pada server.';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

export default errorHandler;
