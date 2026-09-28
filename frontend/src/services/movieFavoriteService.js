import { apiClient } from './apiClient'

export const addFavoriteMovie = (movieData, token) =>
  apiClient.post('/favorites', movieData, token)

export const removeFavoriteMovie = (movieId, token) =>
  apiClient.delete(`/favorites/${movieId}`, token)

export const getFavoriteMovies = (token) =>
  apiClient.get('/favorites', {}, token)

export const checkFavoriteMovie = (movieId, token) =>
  apiClient.get(`/favorites/check/${movieId}`, {}, token)
