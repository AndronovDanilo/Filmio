const mongoose = require('mongoose');

const favoriteMovieSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  movieId: {
    type: String,
    required: true
  },
  addedAt: {
    type: Date,
    default: Date.now,
    required: true
  }
}, { timestamps: true });

// Compound index for uniqueness and fast lookup
favoriteMovieSchema.index({ userId: 1, movieId: 1 }, { unique: true });

// Index for sorted retrieval by addedAt (newest first)
favoriteMovieSchema.index({ userId: 1, addedAt: -1 });

module.exports = mongoose.model('FavoriteMovie', favoriteMovieSchema);