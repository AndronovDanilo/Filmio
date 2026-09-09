const dotenv = require('dotenv');
// CRITICAL: Load environment variables BEFORE importing any modules that use them
dotenv.config();

// CRITICAL: Validate environment variables before anything else
const validateEnv = require('./config/validateEnv');
validateEnv();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const favoriteMoviesRoutes = require('./routes/favoriteMoviesRoutes');
const tmdbRoutes = require('./routes/tmdbRoutes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Налаштування CORS для development та production
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:8080'];

app.use(cors({
  origin: function(origin, callback) {
    // Block requests without origin in production
    if (!origin) {
      if (process.env.NODE_ENV === 'production') {
        console.warn('⚠️ Blocked request without origin in production mode');
        return callback(new Error('CORS policy: Requests without origin are not allowed in production'), false);
      }
      // Allow in development (mobile apps, curl, postman)
      return callback(null, true);
    }

    console.warn('🔍 Incoming origin:', origin);
    console.warn('✅ Allowed origins:', allowedOrigins);

    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'CORS policy: Origin not allowed';
      console.error('❌ Origin blocked:', origin);
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400, // 24 hours
}));
app.use(express.json()); // дозволяє читати JSON
app.use('/authorization', authRoutes); // логін і реєстрація
app.use('/favorites', favoriteMoviesRoutes); // улюблені
app.use('/tmdb', tmdbRoutes); // проксі для TMDB API

// 404 Handler - must be after all routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Ендпоінт ${req.method} ${req.originalUrl} не знайдено`
    }
  });
});

// Global error handler - must be last middleware
app.use(errorHandler);

// Підключення до MongoDB з налаштуваннями пулу підключень
mongoose.connect(process.env.MONGO_URI, {
  maxPoolSize: 10, // Максимум 10 підключень у пулі
  minPoolSize: 2,  // Мінімум 2 підключення
  serverSelectionTimeoutMS: 5000, // Таймаут підключення 5 секунд
  socketTimeoutMS: 45000, // Таймаут сокета 45 секунд
})
  .then(() => console.log('✅ MongoDB підключено успішно'))
  .catch((err) => {
    console.error('❌ CRITICAL: MongoDB connection failed:', err.message);
    console.error('Please check your MONGO_URI and ensure MongoDB is running.');
    process.exit(1);
  });

// Обробка подій відключення від MongoDB
mongoose.connection.on('disconnected', () => {
  console.error('⚠️ MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err.message);
});

// Старт сервера
app.listen(PORT, () => {
  console.log(`Сервер запущено на порті ${PORT}`);
});