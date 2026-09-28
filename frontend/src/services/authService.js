import { apiClient } from './apiClient'

export const uploadPhoto = (file, token) => {
  const formData = new FormData()
  formData.append('photo', file)
  return apiClient.post('/authorization/upload-photo', formData, token, true)
}

export const getPhoto = async (token) => {
  let API_BASE_URL = process.env.VUE_APP_BACKEND_URL || 'http://localhost:5001'

  // Auto-add https:// if missing
  if (API_BASE_URL && !API_BASE_URL.startsWith('http://') && !API_BASE_URL.startsWith('https://')) {
    API_BASE_URL = `https://${API_BASE_URL}`
  }

  const response = await fetch(`${API_BASE_URL}/authorization/photo`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
  if (!response.ok) throw new Error('Failed to fetch photo')
  const blob = await response.blob()
  return URL.createObjectURL(blob)
}

export const register = (data) => apiClient.post('/authorization/registration', data)
export const login = (data) => apiClient.post('/authorization/login', data)
export const getProfile = (token) => apiClient.get('/authorization/profile', {}, token)