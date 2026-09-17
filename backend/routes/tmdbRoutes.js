const express = require('express');
const router = express.Router();
const tmdbRateLimiter = require('../middlewares/tmdbRateLimiter');
const {
  getUpcomingMovies,
  discoverMovies,
  searchMovies,
  getMovieDetails,
  getGenres,
  getPopularMovies,
  getPopularSeries,
  getNowPlayingMovies,
  getTrendingMovies
} = require('../controllers/tmdbController');

// Apply rate limiter to all TMDB routes
router.use(tmdbRateLimiter);

// Публічні ендпоінти (не потребують автентифікації)
router.get('/upcoming', getUpcomingMovies);
router.get('/popular', getPopularMovies);
router.get('/now_playing', getNowPlayingMovies);
router.get('/trending/movie/day', getTrendingMovies);
router.get('/tv/popular', getPopularSeries);
router.get('/discover', discoverMovies);
router.get('/search', searchMovies);
router.get('/genres', getGenres);
router.get('/:id', getMovieDetails);

module.exports = router;
