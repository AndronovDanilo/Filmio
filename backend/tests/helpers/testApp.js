const express = require('express');
const cors = require('cors');
const authRoutes = require('../../routes/authRoutes');
const favoriteMoviesRoutes = require('../../routes/favoriteMoviesRoutes');
const { errorHandler } = require('../../middlewares/errorHandler');

/**
 * Create Express app instance for testing
 * This mirrors the main app setup but without database connection
 */
const createTestApp = () => {
  const app = express();

  // Middleware
  app.use(cors({
    origin: 'http://localhost:8080',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  }));
  app.use(express.json());

  // Routes
  app.use('/authorization', authRoutes);
  app.use('/favorites', favoriteMoviesRoutes);

  // 404 Handler
  app.use((req, res, next) => {
    res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Ендпоінт ${req.method} ${req.originalUrl} не знайдено`
      }
    });
  });

  // Error handler
  app.use(errorHandler);

  return app;
};

module.exports = { createTestApp };
