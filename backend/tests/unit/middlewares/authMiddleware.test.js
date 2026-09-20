const jwt = require('jsonwebtoken');
const authMiddleware = require('../../../middlewares/authMiddleware');
const { generateToken, generateExpiredToken, generateInvalidToken } = require('../../helpers/mockData');

describe('authMiddleware', () => {
  let req, res, next;

  beforeEach(() => {
    // Mock request, response, and next function
    req = {
      headers: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Valid Authorization', () => {
    it('should call next() and set req.userId when valid token is provided', () => {
      // Arrange
      const userId = 'test-user-id-123';
      const validToken = generateToken(userId);
      req.headers.authorization = `Bearer ${validToken}`;

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(next).toHaveBeenCalledTimes(1);
      expect(req.userId).toBe(userId);
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });

    it('should extract userId from token payload correctly', () => {
      // Arrange
      const userId = '507f1f77bcf86cd799439011'; // MongoDB ObjectId format
      const validToken = generateToken(userId);
      req.headers.authorization = `Bearer ${validToken}`;

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(req.userId).toBe(userId);
      expect(next).toHaveBeenCalled();
    });
  });

  describe('Missing Authorization Header', () => {
    it('should return 401 when Authorization header is missing', () => {
      // Arrange - no authorization header set

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Відсутній заголовок Authorization',
        code: 'NO_AUTH_HEADER'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when Authorization header is undefined', () => {
      // Arrange
      req.headers.authorization = undefined;

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Відсутній заголовок Authorization',
        code: 'NO_AUTH_HEADER'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Invalid Authorization Format', () => {
    it('should return 401 when Authorization header has invalid format (no space)', () => {
      // Arrange
      req.headers.authorization = 'InvalidTokenWithoutBearer';

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Невірний формат заголовка Authorization. Очікується: Bearer <token>',
        code: 'INVALID_AUTH_FORMAT'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when Authorization header has too many parts', () => {
      // Arrange
      req.headers.authorization = 'Bearer token extra-part';

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Невірний формат заголовка Authorization. Очікується: Bearer <token>',
        code: 'INVALID_AUTH_FORMAT'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when scheme is not "Bearer"', () => {
      // Arrange
      const validToken = generateToken('test-user-id');
      req.headers.authorization = `Basic ${validToken}`;

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Невірна схема автентифікації. Очікується: Bearer',
        code: 'INVALID_AUTH_FORMAT'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when token is empty after "Bearer"', () => {
      // Arrange
      req.headers.authorization = 'Bearer ';

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Токен не надано',
        code: 'NO_TOKEN'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Invalid Token', () => {
    it('should return 403 when token is signed with wrong secret', () => {
      // Arrange
      const invalidToken = generateInvalidToken();
      req.headers.authorization = `Bearer ${invalidToken}`;

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Невірний токен',
        code: 'TOKEN_INVALID'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 403 when token is malformed', () => {
      // Arrange
      req.headers.authorization = 'Bearer invalid.malformed.token';

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Невірний токен',
        code: 'TOKEN_INVALID'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 403 when token is just random string', () => {
      // Arrange
      req.headers.authorization = 'Bearer randomstring123';

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Невірний токен',
        code: 'TOKEN_INVALID'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Expired Token', () => {
    it('should return 401 when token is expired', async () => {
      // Arrange
      const userId = 'test-user-id';
      const expiredToken = generateExpiredToken(userId);

      // Wait a bit to ensure token is truly expired
      await new Promise(resolve => setTimeout(resolve, 100));

      req.headers.authorization = `Bearer ${expiredToken}`;

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Токен застарів',
        code: 'TOKEN_EXPIRED'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Token Not Active Yet', () => {
    it('should return 403 when token has "nbf" (not before) claim in the future', () => {
      // Arrange
      const userId = 'test-user-id';
      const futureTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour in future
      const notYetActiveToken = jwt.sign(
        { id: userId, nbf: futureTime },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
      );
      req.headers.authorization = `Bearer ${notYetActiveToken}`;

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Токен ще не активний',
        code: 'TOKEN_NOT_ACTIVE'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle token with extra whitespace', () => {
      // Arrange
      const userId = 'test-user-id';
      const validToken = generateToken(userId);
      req.headers.authorization = `Bearer  ${validToken}  `; // Extra spaces

      // Act
      authMiddleware(req, res, next);

      // Assert
      // Extra spaces cause parts.length > 2, so returns INVALID_AUTH_FORMAT with 401
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Невірний формат заголовка Authorization. Очікується: Bearer <token>',
        code: 'INVALID_AUTH_FORMAT'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle lowercase "bearer" scheme', () => {
      // Arrange
      const validToken = generateToken('test-user-id');
      req.headers.authorization = `bearer ${validToken}`; // lowercase

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Невірна схема автентифікації. Очікується: Bearer',
        code: 'INVALID_AUTH_FORMAT'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should not mutate request object when authentication fails', () => {
      // Arrange
      req.headers.authorization = 'Bearer invalid-token';
      const originalReq = { ...req };

      // Act
      authMiddleware(req, res, next);

      // Assert
      expect(req.userId).toBeUndefined();
      expect(req.headers).toEqual(originalReq.headers);
    });
  });
});
