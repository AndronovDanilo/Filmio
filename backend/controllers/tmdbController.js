const axios = require('axios');

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

// Helper function для виконання запитів до TMDB
async function fetchFromTMDB(endpoint, params = {}) {
  try {
    // Видалити параметри зі значенням undefined або null
    const cleanParams = {};
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== 'undefined' && params[key] !== 'null') {
        cleanParams[key] = params[key];
      }
    });

    const response = await axios.get(`${TMDB_BASE_URL}${endpoint}`, {
      params: cleanParams,
      headers: {
        'Authorization': `Bearer ${TMDB_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  } catch (error) {
    console.error('TMDB API Error:', error.response?.data || error.message);
    throw new Error(`TMDB API Error: ${error.response?.status || 500} ${error.response?.statusText || error.message}`);
  }
}

// Отримати upcoming movies
exports.getUpcomingMovies = async (req, res) => {
  try {
    const { page = 1 } = req.query;
    const data = await fetchFromTMDB('/movie/upcoming', { page });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Помилка при отриманні фільмів', error: err.message });
  }
};

// Discover movies з фільтрами
exports.discoverMovies = async (req, res) => {
  try {
    const {
      page = 1,
      with_genres,
      'primary_release_date.gte': dateGte,
      'primary_release_date.lte': dateLte,
      'vote_average.gte': voteGte,
      'vote_average.lte': voteLte,
      sort_by
    } = req.query;

    const params = {
      page,
      with_genres,
      'primary_release_date.gte': dateGte,
      'primary_release_date.lte': dateLte,
      'vote_average.gte': voteGte,
      'vote_average.lte': voteLte,
      sort_by
    };

    const data = await fetchFromTMDB('/discover/movie', params);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Помилка при пошуку фільмів', error: err.message });
  }
};

// Пошук фільмів
exports.searchMovies = async (req, res) => {
  try {
    const { query, page = 1 } = req.query;

    if (!query) {
      return res.status(400).json({ message: 'Параметр query обов\'язковий' });
    }

    const data = await fetchFromTMDB('/search/movie', { query, page });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Помилка при пошуку фільмів', error: err.message });
  }
};

// Отримати деталі фільму
exports.getMovieDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: 'ID фільму обов\'язковий' });
    }

    const data = await fetchFromTMDB(`/movie/${id}`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Помилка при отриманні деталей фільму', error: err.message });
  }
};

// Отримати список жанрів
exports.getGenres = async (req, res) => {
  try {
    const data = await fetchFromTMDB('/genre/movie/list');
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Помилка при отриманні жанрів', error: err.message });
  }
};

// Отримати популярні фільми
exports.getPopularMovies = async (req, res) => {
  try {
    const { page = 1 } = req.query;
    const data = await fetchFromTMDB('/movie/popular', { page });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Помилка при отриманні популярних фільмів', error: err.message });
  }
};

// Отримати популярні серіали
exports.getPopularSeries = async (req, res) => {
  try {
    const { page = 1 } = req.query;
    const data = await fetchFromTMDB('/tv/popular', { page });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Помилка при отриманні популярних серіалів', error: err.message });
  }
};

// Отримати фільми в прокаті
exports.getNowPlayingMovies = async (req, res) => {
  try {
    const { page = 1 } = req.query;
    const data = await fetchFromTMDB('/movie/now_playing', { page });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Помилка при отриманні фільмів в прокаті', error: err.message });
  }
};

// Отримати trending фільми
exports.getTrendingMovies = async (req, res) => {
  try {
    const { page = 1 } = req.query;
    const data = await fetchFromTMDB('/trending/movie/day', { page });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Помилка при отриманні trending фільмів', error: err.message });
  }
};
