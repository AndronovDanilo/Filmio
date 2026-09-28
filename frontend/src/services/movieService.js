import ApiClient from './apiClient'

const BACKEND_URL = process.env.VUE_APP_BACKEND_URL || "http://localhost:5001"
const tmdbClient = new ApiClient(`${BACKEND_URL}/tmdb`)

/**
 * Універсальна функція для виконання запитів до TMDB API через бекенд проксі
 * @param {string} path - Шлях до ресурсу
 * @param {object} params - Додаткові параметри запиту
 * @returns {Promise<any>}
 */
async function fetchData(path, params = {}) {
  return await tmdbClient.get(`/${path}`, params)
}

// Функції для отримання фільмів через бекенд проксі
export const getUpcomingMovies = () =>
  fetchData("upcoming").then((data) => data.results);
export const getPopularMovies = () =>
  fetchData("popular").then((data) => data.results);
export const getPopularSeries = () =>
  fetchData("tv/popular").then((data) => data.results);
export const getNowPlayingMovies = () =>
  fetchData("now_playing").then((data) => data.results);
export const getTrendingMovies = () =>
  fetchData("trending/movie/day").then((data) => data.results);
export const getGenreMovies = () =>
  fetchData("genres").then((data) => data.genres);

/**
 * Отримання списку фільмів із додатковими фільтрами
 * @param {object} filters - Об'єкт із фільтрами
 * @returns {Promise<any[]>}
 */
export const getDiscoverMovies = (filters = {}) =>
  fetchData("discover", {
    ...filters,
  }).then((data) => ({
    response: data.results,
    total_pages: data.total_pages,
  }));

/**
 * Отримайте найвищий рівень деталей фільму за ідентифікатором.
 * @param {object} movie_id - Число з ідентифікатором фільму
 * @returns {Promise<any[]>}
 */
export const getDetailsMovies = (movie_id) =>
  fetchData(`${movie_id}`).then((data) => data);

/**
 * Пошук фільмів за запитом
 * @param {string} query - Пошуковий запит
 * @returns {Promise<object>} Об'єкт з результатами пошуку
 */
export const searchMovies = (query) =>
  fetchData(`search`, { query: query }).then((data) => data);

/**
 * Отримання деталей одного фільму за ID
 * @param {string|number} movieId - ID фільму
 * @returns {Promise<any>} Дані про фільм
 */
export const getMovieDetails = (movieId) =>
  fetchData(`${movieId}`).then((data) => data);

/**
 * Отримання деталей кількох фільмів пакетно
 * @param {Array<string|number>} movieIds - Масив ID фільмів
 * @returns {Promise<any[]>} Масив даних про фільми
 */
export const getBatchMovieDetails = async (movieIds) => {
  const promises = movieIds.map(id => getMovieDetails(id).catch(() => null));
  return Promise.all(promises);
};
