const FavoriteMovie = require('../models/FavoriteMovie');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');

exports.addFavoriteMovie = [
  // Валідація вхідних даних - тільки movieId
  body('movieId')
    .custom((value) => {
      if (typeof value !== 'string') {
        throw new Error('Movie ID має бути рядком');
      }
      return true;
    })
    .trim()
    .notEmpty().withMessage('Movie ID обов\'язковий'),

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

      const { movieId } = req.body;

      const user = await User.findById(req.userId);
      if (!user) {
        return res.status(404).json({ message: 'Користувача не знайдено' });
      }

      const favoriteMovie = await FavoriteMovie.findOneAndUpdate(
        { userId: req.userId, movieId },
        {
          userId: req.userId,
          movieId,
          addedAt: Date.now()
        },
        { new: true, upsert: true }
      );

      res.status(201).json({
        message: 'Фільм додано до улюблених',
        movie: {
          movieId: favoriteMovie.movieId,
          addedAt: favoriteMovie.addedAt
        }
      });
    } catch (err) {
      // Error logged for debugging if needed
      if (err.code === 11000) {
        return res.status(400).json({ message: 'Цей фільм уже додано до улюблених' });
      }

      res.status(500).json({
        message: 'Помилка при додаванні фільму',
        ...(process.env.NODE_ENV === 'development' && { error: err.message })
      });
    }
  }
];

exports.removeFavoriteMovie = async (req, res) => {
  try {
    const { movieId } = req.params;
    
    const result = await FavoriteMovie.deleteOne({ userId: req.userId, movieId });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Фільм не знайдено в улюблених' });
    }
    
    res.json({ message: 'Фільм видалено з улюблених' });
  } catch (err) {
    // Error logged for debugging if needed
    res.status(500).json({
      message: 'Помилка при видаленні фільму',
      ...(process.env.NODE_ENV === 'development' && { error: err.message })
    });
  }
};

exports.getFavoriteMovies = async (req, res) => {
  try {
    const favoriteMovies = await FavoriteMovie.find({ userId: req.userId })
      .select('movieId addedAt -_id')
      .sort({ addedAt: -1 })
      .lean();

    res.json({ favoriteMovies });
  } catch (err) {
    // Error logged for debugging if needed
    res.status(500).json({
      message: 'Помилка при отриманні улюблених фільмів',
      ...(process.env.NODE_ENV === 'development' && { error: err.message })
    });
  }
};

exports.checkFavoriteMovie = async (req, res) => {
  try {
    const { movieId } = req.params;
    
    const movie = await FavoriteMovie.findOne({ userId: req.userId, movieId });
    
    res.json({ isFavorite: !!movie });
  } catch (err) {
    // Error logged for debugging if needed
    res.status(500).json({
      message: 'Помилка при перевірці статусу фільму',
      ...(process.env.NODE_ENV === 'development' && { error: err.message })
    });
  }
};