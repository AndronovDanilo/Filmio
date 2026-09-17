const rateLimit = require('express-rate-limit');

/**
 * Rate limiter for TMDB API endpoints
 * TMDB limits: 40 requests per 10 seconds
 * We set max to 40 to stay within limits
 */
const tmdbRateLimiter = rateLimit({
  windowMs: 10 * 1000, // 10 seconds
  max: 40, // Max 40 requests per window
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Занадто багато запитів до TMDB API. Будь ласка, спробуйте через декілька секунд.'
    }
  },
  // Skip rate limiting for successful requests to avoid blocking legitimate traffic
  skipSuccessfulRequests: false,
  // Skip failed requests to prevent abuse
  skipFailedRequests: false,
});

module.exports = tmdbRateLimiter;
