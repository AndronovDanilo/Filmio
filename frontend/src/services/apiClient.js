class ApiClient {
  constructor(baseURL) {
    this.baseURL = baseURL
  }

  getHeaders(token, isFormData = false) {
    const headers = {}

    if (!isFormData) {
      headers['Content-Type'] = 'application/json'
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    return headers
  }

  async handleResponse(response) {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const errorMessage = errorData.message || this.getErrorMessage(response.status)
      throw new Error(errorMessage)
    }
    return response.json()
  }

  getErrorMessage(status) {
    const errorMessages = {
      400: 'Неправильний запит. Перевірте введені дані',
      401: 'Немає авторизації. Будь ласка, увійдіть знову',
      403: 'Доступ заборонено',
      404: 'Ресурс не знайдено',
      429: 'Забагато запитів. Спробуйте пізніше',
      500: 'Помилка сервера. Спробуйте пізніше',
      502: 'Сервер тимчасово недоступний',
      503: 'Сервіс тимчасово недоступний'
    }

    if (status >= 500) {
      return errorMessages[500]
    }

    return errorMessages[status] || `Помилка HTTP: ${status}`
  }

  createRequestConfig(method, data, token, isFormData = false) {
    const config = {
      method,
      headers: this.getHeaders(token, isFormData)
    }

    if (data) {
      if (isFormData) {
        config.body = data
      } else if (method !== 'GET' && method !== 'HEAD') {
        config.body = JSON.stringify(data)
      }
    }

    return config
  }

  buildUrl(endpoint, params = {}) {
    const url = new URL(`${this.baseURL}${endpoint}`)

    if (params && Object.keys(params).length > 0) {
      url.search = new URLSearchParams(params).toString()
    }

    return url.toString()
  }

  async request(endpoint, method = 'GET', data = null, token = null, isFormData = false, params = {}) {
    const url = this.buildUrl(endpoint, params)
    const config = this.createRequestConfig(method, data, token, isFormData)
    const response = await fetch(url, config)
    return await this.handleResponse(response)
  }

  async get(endpoint, params = {}, token = null) {
    return this.request(endpoint, 'GET', null, token, false, params)
  }

  async post(endpoint, data, token = null, isFormData = false) {
    return this.request(endpoint, 'POST', data, token, isFormData)
  }

  async put(endpoint, data, token = null) {
    return this.request(endpoint, 'PUT', data, token)
  }

  async delete(endpoint, token = null) {
    return this.request(endpoint, 'DELETE', null, token)
  }

  async patch(endpoint, data, token = null) {
    return this.request(endpoint, 'PATCH', data, token)
  }
}

let API_BASE_URL = process.env.VUE_APP_BACKEND_URL || 'http://localhost:5001'

if (API_BASE_URL && !API_BASE_URL.startsWith('http://') && !API_BASE_URL.startsWith('https://')) {
  API_BASE_URL = `https://${API_BASE_URL}`
}

console.warn('🔧 API_BASE_URL:', API_BASE_URL)

export const apiClient = new ApiClient(API_BASE_URL)
export default ApiClient
