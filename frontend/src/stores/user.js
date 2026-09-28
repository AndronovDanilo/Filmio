import { defineStore } from 'pinia'
import { ref } from 'vue'
import { jwtDecode } from 'jwt-decode'
import { getProfile, getPhoto } from '@/services/authService'
import { getBatchMovieDetails } from '@/services/movieService'
import { revokeImageUrl } from '@/utils/imageUtils'
import { logout } from '@/utils/authLogout'

export const useUserStore = defineStore('user', () => {
  const name = ref(null)
  const photo = ref(null)
  const isLoading = ref(false)
  const favoriteMovies = ref([])

  function isTokenValid(token) {
    try {
      const decoded = jwtDecode(token)
      const currentTime = Date.now() / 1000

      if (decoded.exp && decoded.exp < currentTime) {
        return false
      }

      return true
    } catch (error) {
      return false
    }
  }

  async function fetchUser() {
    // Prevent concurrent requests
    if (isLoading.value) return

    isLoading.value = true
    try {
      const token = localStorage.getItem('token')
      if (!token) return

      if (!isTokenValid(token)) {
        logout()
        return
      }

      const user = await getProfile(token)
      name.value = user.name

      // Enrich favoriteMovies with TMDB data
      if (user.favoriteMovies && user.favoriteMovies.length > 0) {
        const movieIds = user.favoriteMovies.map(fav => fav.movieId)
        const movieDetails = await getBatchMovieDetails(movieIds)

        favoriteMovies.value = user.favoriteMovies.map((fav, index) => ({
          ...movieDetails[index],
          movieId: fav.movieId,
          addedAt: fav.addedAt
        })).filter(movie => movie.id) // Filter out failed fetches
      } else {
        favoriteMovies.value = []
      }

      // Load photo separately if it exists
      if (user.hasPhoto) {
        try {
          photo.value = await getPhoto(token)
        } catch (error) {
          console.error('Failed to load photo:', error)
          photo.value = null
        }
      } else {
        photo.value = null
      }
    } catch (error) {
      logout()
    } finally {
      isLoading.value = false
    }
  }

  function resetUser() {
    if (photo.value) {
      revokeImageUrl(photo.value)
    }
    name.value = null
    photo.value = null
    favoriteMovies.value = []
    isLoading.value = false
  }

  function addFavorite(movie) {
    const exists = favoriteMovies.value.some(fav => +fav.movieId === +movie.movieId)
    if (!exists) {
      favoriteMovies.value.push(movie)
    }
  }

  function removeFavorite(movieId) {
    favoriteMovies.value = favoriteMovies.value.filter(fav => +fav.movieId !== +movieId)
  }

  function logoutUser() {
    if (photo.value) {
      revokeImageUrl(photo.value)
    }

    localStorage.removeItem('token')
    localStorage.removeItem('id')

    name.value = null
    photo.value = null
    favoriteMovies.value = []
    isLoading.value = false
  }

  return {
    name,
    photo,
    isLoading,
    favoriteMovies,
    fetchUser,
    resetUser,
    addFavorite,
    removeFavorite,
    logoutUser
  }
})
