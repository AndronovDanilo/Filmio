export const bufferToBase64Image = (buffer, contentType) => {
  if (!buffer || !contentType) return null

  if (typeof buffer === 'string') {
    return `data:${contentType};base64,${buffer}`
  }

  try {
    const uint8Array = new Uint8Array(buffer)
    const blob = new Blob([uint8Array], { type: contentType })
    return URL.createObjectURL(blob)
  } catch (error) {
    return null
  }
}

export const revokeImageUrl = (url) => {
  if (url && url.startsWith('blob:')) {
    URL.revokeObjectURL(url)
  }
}

export const getOptimizedImageUrl = (path, size = 'w500') => {
  if (!path) return null

  const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'
  const VALID_SIZES = ['w300', 'w500', 'w780', 'w1280', 'original']

  const validSize = VALID_SIZES.includes(size) ? size : 'w500'

  return `${TMDB_IMAGE_BASE}/${validSize}${path}`
}

export const getResponsiveImageUrl = (path) => {
  if (!path) return null

  const isLargeScreen = window.innerWidth >= 1024

  return getOptimizedImageUrl(path, isLargeScreen ? 'w1280' : 'w780')
}
