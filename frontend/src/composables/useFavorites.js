import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { useToast } from 'vue-toastification'
import { addFavoriteMovie, removeFavoriteMovie } from '@/services/movieFavoriteService'

export function useFavorites() {
  const userStore = useUserStore()
  const toast = useToast()

  const authToken = computed(() => localStorage.getItem('token'))

  const favoritesMediaIds = computed(() => {
    return userStore.favoriteMovies?.map((item) => Number(item.movieId)) || []
  })

  const isFavorite = (movieId) => {
    return favoritesMediaIds.value.includes(Number(movieId))
  }

  const toggleFavorite = async (movie) => {
    const movieId = movie.id || movie.movieId

    if (isFavorite(movieId)) {
      await removeFromFavorites(movieId)
    } else {
      await addToFavorites(movie)
    }
  }

  const addToFavorites = async (movie) => {
    const movieId = movie.id || movie.movieId

    // Backend now only requires movieId
    const payload = {
      movieId: String(movieId)
    }

    try {
      const response = await addFavoriteMovie(payload, authToken.value)

      // Add full movie object to local state with backend response data
      const favoriteMovie = {
        ...movie,
        movieId: String(movieId),
        addedAt: response.movie?.addedAt || new Date().toISOString()
      }

      userStore.addFavorite(favoriteMovie)
    } catch (error) {
      toast.error(`Не вдалося додати до обраного. ${error}`, {
        position: 'bottom-right',
        timeout: 2000,
      })
      throw error
    }
  }

  const removeFromFavorites = async (movieId) => {
    try {
      await removeFavoriteMovie(movieId, authToken.value)
      userStore.removeFavorite(movieId)
    } catch (error) {
      toast.error(`Не вдалося видалити з обраного. ${error}`, {
        position: 'bottom-right',
        timeout: 2000,
      })
      throw error
    }
  }

  return {
    isFavorite,
    toggleFavorite,
    addToFavorites,
    removeFromFavorites,
    favoritesMediaIds
  }
}
