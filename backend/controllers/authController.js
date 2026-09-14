const User = require('../models/User');
const FavoriteMovie = require('../models/FavoriteMovie');
const RefreshToken = require('../models/RefreshToken');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { body, validationResult } = require('express-validator');

// Налаштування multer з валідацією файлів
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB максимум
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Тільки зображення формату JPEG, PNG, JPG, WEBP дозволені'), false);
    }
  }
});

exports.register = [
  // Валідація вхідних даних
  body('email')
    .isEmail().withMessage('Невірний формат email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Пароль має бути мінімум 8 символів')
    .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])/).withMessage('Пароль має містити цифри, малі та великі літери'),
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Ім\'я має бути від 2 до 50 символів')
    .escape(),

  async (req, res) => {
    try {
      // Перевірка результатів валідації
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Помилки валідації',
          errors: errors.array()
        });
      }

      const { name, email, password } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) return res.status(400).json({ message: 'Користувач уже існує' });

      const hashedPassword = await bcrypt.hash(password, 12); // Збільшено до 12 раундів

      const user = new User({ name, email, password: hashedPassword });
      await user.save();

      res.status(201).json({ message: 'Користувач зареєстрований' });
    } catch (err) {
      // Error logged for debugging if needed
      res.status(500).json({
        message: 'Помилка реєстрації',
        ...(process.env.NODE_ENV === 'development' && { error: err.message })
      });
    }
  }
];

exports.login = [
  // Валідація вхідних даних
  body('email')
    .isEmail().withMessage('Невірний формат email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Пароль обов\'язковий'),

  async (req, res) => {
    try {
      // Перевірка результатів валідації
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Помилки валідації',
          errors: errors.array()
        });
      }

      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ message: 'Користувача не знайдено' });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ message: 'Невірний пароль' });

      // Access token - короткий час життя
      const accessToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '15m' });

      // Refresh token - довгий час життя з унікальним jti
      const refreshToken = jwt.sign(
        {
          id: user._id,
          jti: require('crypto').randomBytes(16).toString('hex') // Unique token ID
        },
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Save refresh token to database for security
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

      await RefreshToken.create({
        userId: user._id,
        token: refreshToken,
        expiresAt,
        createdAt: new Date()
      });

      res.json({
        token: accessToken,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        }
      });
    } catch (err) {
      // Error logged for debugging if needed
      res.status(500).json({
        message: 'Помилка логіну',
        ...(process.env.NODE_ENV === 'development' && { error: err.message })
      });
    }
  }
];

exports.getProfile = async (req, res) => {
  try {
    // Fix N+1 query: Run both queries in parallel using Promise.all
    const [user, favoriteMovies] = await Promise.all([
      User.findById(req.userId)
        .select('-password -photo.data')
        .lean(),
      FavoriteMovie.find({ userId: req.userId })
        .select('movieId addedAt')
        .lean()
    ]);

    if (!user) {
      return res.status(404).json({ message: 'Користувача не знайдено' });
    }

    const userProfile = {
      id: user._id,
      email: user.email,
      name: user.name,
      hasPhoto: !!(user.photo && user.photo.contentType),
      photoUrl: user.photo && user.photo.contentType ? `/authorization/photo` : null,
      favoriteMovies
    };

    res.json(userProfile);
  } catch (err) {
    // Error logged for debugging if needed
    res.status(500).json({ message: 'Помилка отримання профілю' });
  }
};

exports.uploadPhoto = [
  upload.single('photo'),
  async (req, res) => {
    try {
      // Перевірка наявності файлу
      if (!req.file) {
        return res.status(400).json({ message: 'Файл не надано' });
      }

      // Додаткова перевірка MIME type (multer вже перевіряє, але для надійності)
      const allowedMimes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
      if (!allowedMimes.includes(req.file.mimetype)) {
        return res.status(400).json({ message: 'Недозволений тип файлу. Дозволені: JPEG, PNG, JPG, WEBP' });
      }

      // Перевірка розміру (5MB)
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ message: 'Файл занадто великий. Максимальний розмір: 5MB' });
      }

      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: 'Користувача не знайдено' });

      user.photo = {
        data: req.file.buffer,
        contentType: req.file.mimetype
      };

      await user.save();

      res.json({ message: 'Фото завантажено успішно' });
    } catch (err) {
      // Error logged for debugging if needed
      // Обробка помилок multer
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message: 'Файл занадто великий. Максимальний розмір: 5MB' });
        }
        return res.status(400).json({
          message: 'Помилка завантаження файлу',
          ...(process.env.NODE_ENV === 'development' && { error: err.message })
        });
      }
      res.status(500).json({
        message: 'Помилка при завантаженні фото',
        ...(process.env.NODE_ENV === 'development' && { error: err.message })
      });
    }
  }
];

exports.getPhoto = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user || !user.photo || !user.photo.data) {
      return res.status(404).json({ message: 'Фото не знайдено' });
    }

    res.set('Content-Type', user.photo.contentType);
    res.send(user.photo.data);
  } catch (err) {
    // Error logged for debugging if needed
    res.status(500).json({ message: 'Помилка отримання фото' });
  }
};

// Оновлення access token за допомогою refresh token з ротацією
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        message: 'Refresh token не надано',
        code: 'NO_REFRESH_TOKEN'
      });
    }

    // Використовуємо окремий секрет для refresh токена або той самий
    const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;

    const decoded = jwt.verify(refreshToken, refreshSecret);

    // Check if refresh token exists in database
    const storedToken = await RefreshToken.findOne({ token: refreshToken, userId: decoded.id });
    if (!storedToken) {
      return res.status(401).json({
        message: 'Невірний або застарілий refresh token',
        code: 'INVALID_REFRESH_TOKEN'
      });
    }

    // Перевірка чи користувач існує
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(403).json({
        message: 'Користувача не знайдено',
        code: 'USER_NOT_FOUND'
      });
    }

    // Delete old refresh token (rotation)
    await RefreshToken.deleteOne({ _id: storedToken._id });

    // Generate new access token
    const newAccessToken = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    // Generate new refresh token with unique jti
    const newRefreshToken = jwt.sign(
      {
        id: user._id,
        jti: require('crypto').randomBytes(16).toString('hex') // Unique token ID
      },
      refreshSecret,
      { expiresIn: '7d' }
    );

    // Save new refresh token to database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

    await RefreshToken.create({
      userId: user._id,
      token: newRefreshToken,
      expiresAt,
      createdAt: new Date()
    });

    res.json({
      token: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Refresh token застарів',
        code: 'TOKEN_EXPIRED'
      });
    } else if (err.name === 'JsonWebTokenError') {
      return res.status(403).json({
        message: 'Невірний refresh token',
        code: 'INVALID_TOKEN'
      });
    }
    res.status(403).json({
      message: 'Помилка при оновленні токена',
      code: 'REFRESH_ERROR',
      ...(process.env.NODE_ENV === 'development' && { error: err.message })
    });
  }
};

// Logout - invalidate refresh token
exports.logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        message: 'Refresh token не надано',
        code: 'NO_REFRESH_TOKEN'
      });
    }

    // Delete refresh token from database
    const result = await RefreshToken.deleteOne({ token: refreshToken, userId: req.userId });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: 'Refresh token не знайдено',
        code: 'TOKEN_NOT_FOUND'
      });
    }

    res.json({
      message: 'Успішно вийшли з системи',
      success: true
    });
  } catch (err) {
    // Error logged for debugging if needed
    res.status(500).json({
      message: 'Помилка при виході з системи',
      code: 'LOGOUT_ERROR',
      ...(process.env.NODE_ENV === 'development' && { error: err.message })
    });
  }
};