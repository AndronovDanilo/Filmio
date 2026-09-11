const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  // Check if Authorization header exists
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      message: 'Відсутній заголовок Authorization',
      code: 'NO_AUTH_HEADER'
    });
  }

  // Validate Authorization header format (should be "Bearer <token>")
  const parts = authHeader.split(' ');

  if (parts.length !== 2) {
    return res.status(401).json({
      message: 'Невірний формат заголовка Authorization. Очікується: Bearer <token>',
      code: 'INVALID_AUTH_FORMAT'
    });
  }

  const [scheme, token] = parts;

  // Validate scheme is "Bearer"
  if (scheme !== 'Bearer') {
    return res.status(401).json({
      message: 'Невірна схема автентифікації. Очікується: Bearer',
      code: 'INVALID_AUTH_FORMAT'
    });
  }

  // Validate token exists
  if (!token) {
    return res.status(401).json({
      message: 'Токен не надано',
      code: 'NO_TOKEN'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Токен застарів',
        code: 'TOKEN_EXPIRED'
      });
    } else if (err.name === 'JsonWebTokenError') {
      return res.status(403).json({
        message: 'Невірний токен',
        code: 'TOKEN_INVALID'
      });
    } else if (err.name === 'NotBeforeError') {
      return res.status(403).json({
        message: 'Токен ще не активний',
        code: 'TOKEN_NOT_ACTIVE'
      });
    }
    return res.status(403).json({
      message: 'Помилковий токен',
      code: 'TOKEN_MALFORMED'
    });
  }
};