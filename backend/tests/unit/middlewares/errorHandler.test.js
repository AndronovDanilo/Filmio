const { AppError, errorHandler } = require('../../../middlewares/errorHandler');

describe('AppError Class', () => {
  it('should create AppError instance with message, statusCode, and code', () => {
    // Arrange & Act
    const error = new AppError('Test error message', 400, 'TEST_ERROR');

    // Assert
    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('Test error message');
    expect(error.statusCode).toBe(400);
    expect(error.code).toBe('TEST_ERROR');
    expect(error.isOperational).toBe(true);
  });

  it('should create AppError with default code "ERROR" when code is not provided', () => {
    // Arrange & Act
    const error = new AppError('Test error', 404);

    // Assert
    expect(error.message).toBe('Test error');
    expect(error.statusCode).toBe(404);
    expect(error.code).toBe('ERROR');
    expect(error.isOperational).toBe(true);
  });

  it('should capture stack trace', () => {
    // Arrange & Act
    const error = new AppError('Test error', 500);

    // Assert
    expect(error.stack).toBeDefined();
    expect(typeof error.stack).toBe('string');
    expect(error.stack).toContain('Error');
  });

  it('should have isOperational flag set to true', () => {
    // Arrange & Act
    const error = new AppError('Operational error', 400);

    // Assert
    expect(error.isOperational).toBe(true);
  });

  it('should extend native Error class', () => {
    // Arrange & Act
    const error = new AppError('Test', 500);

    // Assert
    expect(error instanceof Error).toBe(true);
    expect(error instanceof AppError).toBe(true);
  });
});

describe('errorHandler Middleware', () => {
  let req, res, next, consoleErrorSpy;

  beforeEach(() => {
    // Mock request, response, and next function
    req = {
      originalUrl: '/test/url',
      method: 'GET',
      userId: 'test-user-123'
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();

    // Spy on console.error to verify logging
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
    consoleErrorSpy.mockRestore();
    // Reset NODE_ENV to default
    delete process.env.NODE_ENV;
  });

  describe('Default Error Handling', () => {
    it('should return 500 with default message when error has no statusCode', () => {
      // Arrange
      const error = new Error('Generic error');

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Generic error'
        }
      });
    });

    it('should use default Ukrainian message when error message is missing', () => {
      // Arrange
      const error = new Error();
      error.message = ''; // Empty message

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Внутрішня помилка сервера'
        }
      });
    });

    it('should preserve custom statusCode from AppError', () => {
      // Arrange
      const error = new AppError('Custom error', 418, 'CUSTOM_CODE');

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(418);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'CUSTOM_CODE',
          message: 'Custom error'
        }
      });
    });
  });

  describe('Mongoose ValidationError', () => {
    it('should handle ValidationError and return 400', () => {
      // Arrange
      const error = new Error('Validation failed');
      error.name = 'ValidationError';

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Помилка валідації даних'
        }
      });
    });

    it('should override original error message for ValidationError', () => {
      // Arrange
      const error = new Error('User validation failed: email: Path `email` is required');
      error.name = 'ValidationError';

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Помилка валідації даних'
        }
      });
    });
  });

  describe('Mongoose Duplicate Key Error (11000)', () => {
    it('should handle duplicate key error and return 409', () => {
      // Arrange
      const error = new Error('E11000 duplicate key error');
      error.code = 11000;

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'DUPLICATE_ERROR',
          message: 'Дублікат запису в базі даних'
        }
      });
    });

    it('should override original message for duplicate key errors', () => {
      // Arrange
      const error = new Error('E11000 duplicate key error collection: users index: email_1 dup key: { email: "test@test.com" }');
      error.code = 11000;

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'DUPLICATE_ERROR',
          message: 'Дублікат запису в базі даних'
        }
      });
    });
  });

  describe('Mongoose CastError', () => {
    it('should handle CastError and return 400', () => {
      // Arrange
      const error = new Error('Cast to ObjectId failed');
      error.name = 'CastError';

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Невірний формат ідентифікатора'
        }
      });
    });

    it('should override original CastError message', () => {
      // Arrange
      const error = new Error('Cast to ObjectId failed for value "invalid-id" at path "_id"');
      error.name = 'CastError';

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Невірний формат ідентифікатора'
        }
      });
    });
  });

  describe('JWT JsonWebTokenError', () => {
    it('should handle JsonWebTokenError and return 403', () => {
      // Arrange
      const error = new Error('invalid signature');
      error.name = 'JsonWebTokenError';

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Невірний токен'
        }
      });
    });

    it('should override original JsonWebTokenError message', () => {
      // Arrange
      const error = new Error('jwt malformed');
      error.name = 'JsonWebTokenError';

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Невірний токен'
        }
      });
    });
  });

  describe('JWT TokenExpiredError', () => {
    it('should handle TokenExpiredError and return 401', () => {
      // Arrange
      const error = new Error('jwt expired');
      error.name = 'TokenExpiredError';

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Токен застарів'
        }
      });
    });

    it('should override original TokenExpiredError message', () => {
      // Arrange
      const error = new Error('jwt expired at 2024-01-01T00:00:00.000Z');
      error.name = 'TokenExpiredError';

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Токен застарів'
        }
      });
    });
  });

  describe('500+ Error Logging', () => {
    it('should log errors with statusCode >= 500 to console', () => {
      // Arrange
      const error = new AppError('Server error', 500, 'SERVER_ERROR');

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith('❌ Server Error:', expect.objectContaining({
        message: 'Server error',
        stack: expect.any(String),
        url: '/test/url',
        method: 'GET',
        userId: 'test-user-123',
        timestamp: expect.any(String)
      }));
    });

    it('should log errors with statusCode 503', () => {
      // Arrange
      const error = new AppError('Service unavailable', 503);

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith('❌ Server Error:', expect.any(Object));
    });

    it('should not log errors with statusCode < 500', () => {
      // Arrange
      const error = new AppError('Bad request', 400);

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('should not log errors with statusCode 404', () => {
      // Arrange
      const error = new AppError('Not found', 404);

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('should log timestamp in ISO format', () => {
      // Arrange
      const error = new AppError('Server error', 500);

      // Act
      errorHandler(error, req, res, next);

      // Assert
      const loggedData = consoleErrorSpy.mock.calls[0][1];
      expect(loggedData.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('should include request context in error log', () => {
      // Arrange
      req.originalUrl = '/api/users/123';
      req.method = 'POST';
      req.userId = 'user-456';
      const error = new Error('Database connection failed');
      error.statusCode = 500;

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(consoleErrorSpy).toHaveBeenCalledWith('❌ Server Error:', expect.objectContaining({
        url: '/api/users/123',
        method: 'POST',
        userId: 'user-456'
      }));
    });
  });

  describe('Development vs Production Mode', () => {
    describe('Development Mode', () => {
      beforeEach(() => {
        process.env.NODE_ENV = 'development';
      });

      it('should include stack trace for operational errors in development', () => {
        // Arrange
        const error = new AppError('Test error', 400, 'TEST_ERROR');

        // Act
        errorHandler(error, req, res, next);

        // Assert
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'TEST_ERROR',
            message: 'Test error',
            stack: expect.any(String)
          }
        });
      });

      it('should not include stack trace for non-operational errors in development', () => {
        // Arrange
        const error = new Error('Non-operational error');
        error.statusCode = 400;
        error.isOperational = false;

        // Act
        errorHandler(error, req, res, next);

        // Assert
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Non-operational error'
          }
        });
      });

      it('should show original error message for 500+ errors in development', () => {
        // Arrange
        const error = new Error('Detailed internal error');
        error.statusCode = 500;

        // Act
        errorHandler(error, req, res, next);

        // Assert
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Detailed internal error'
          }
        });
      });

      it('should include stack trace for AppError with 404 in development', () => {
        // Arrange
        const error = new AppError('Resource not found', 404, 'NOT_FOUND');

        // Act
        errorHandler(error, req, res, next);

        // Assert
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Resource not found',
            stack: expect.any(String)
          }
        });
      });
    });

    describe('Production Mode', () => {
      beforeEach(() => {
        process.env.NODE_ENV = 'production';
      });

      it('should not include stack trace in production', () => {
        // Arrange
        const error = new AppError('Test error', 400, 'TEST_ERROR');

        // Act
        errorHandler(error, req, res, next);

        // Assert
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'TEST_ERROR',
            message: 'Test error'
          }
        });
      });

      it('should hide detailed error messages for 500+ errors in production', () => {
        // Arrange
        const error = new Error('Detailed internal error that should be hidden');
        error.statusCode = 500;

        // Act
        errorHandler(error, req, res, next);

        // Assert
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Внутрішня помилка сервера'
          }
        });
      });

      it('should show original message for errors < 500 in production', () => {
        // Arrange
        const error = new AppError('Validation failed', 400, 'VALIDATION_ERROR');

        // Act
        errorHandler(error, req, res, next);

        // Assert
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed'
          }
        });
      });

      it('should hide message for 503 errors in production', () => {
        // Arrange
        const error = new Error('Database connection pool exhausted');
        error.statusCode = 503;

        // Act
        errorHandler(error, req, res, next);

        // Assert
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Внутрішня помилка сервера'
          }
        });
      });
    });

    describe('No NODE_ENV Set', () => {
      beforeEach(() => {
        delete process.env.NODE_ENV;
      });

      it('should not include stack trace when NODE_ENV is not set', () => {
        // Arrange
        const error = new AppError('Test error', 400);

        // Act
        errorHandler(error, req, res, next);

        // Assert
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'ERROR',
            message: 'Test error'
          }
        });
      });

      it('should show original error message for 500+ errors when NODE_ENV is not set', () => {
        // Arrange
        const error = new Error('Internal error');
        error.statusCode = 500;

        // Act
        errorHandler(error, req, res, next);

        // Assert
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal error'
          }
        });
      });
    });
  });

  describe('Response Structure', () => {
    it('should always return success: false', () => {
      // Arrange
      const error = new AppError('Any error', 400);

      // Act
      errorHandler(error, req, res, next);

      // Assert
      const responseData = res.json.mock.calls[0][0];
      expect(responseData.success).toBe(false);
    });

    it('should always include error object with code and message', () => {
      // Arrange
      const error = new AppError('Test error', 400, 'TEST_CODE');

      // Act
      errorHandler(error, req, res, next);

      // Assert
      const responseData = res.json.mock.calls[0][0];
      expect(responseData.error).toBeDefined();
      expect(responseData.error.code).toBe('TEST_CODE');
      expect(responseData.error.message).toBe('Test error');
    });

    it('should set correct HTTP status code', () => {
      // Arrange
      const error = new AppError('Forbidden', 403, 'FORBIDDEN');

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should not call next() function', () => {
      // Arrange
      const error = new AppError('Test error', 400);

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle error with both statusCode and name properties', () => {
      // Arrange - ValidationError should override the statusCode
      const error = new Error('Validation failed');
      error.name = 'ValidationError';
      error.statusCode = 418; // This should be overridden to 400

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Помилка валідації даних'
        }
      });
    });

    it('should handle error with both code 11000 and statusCode', () => {
      // Arrange - Duplicate error should override statusCode
      const error = new Error('Duplicate key');
      error.code = 11000;
      error.statusCode = 400; // This should be overridden to 409

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(409);
    });

    it('should handle error without req.userId', () => {
      // Arrange
      delete req.userId;
      const error = new Error('Server error');
      error.statusCode = 500;

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(consoleErrorSpy).toHaveBeenCalledWith('❌ Server Error:', expect.objectContaining({
        userId: undefined
      }));
    });

    it('should handle error with null message', () => {
      // Arrange
      const error = new Error();
      error.message = null;

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Внутрішня помилка сервера'
        }
      });
    });

    it('should handle multiple error types (ValidationError and duplicate key)', () => {
      // Arrange
      const error = new Error('Complex error');
      error.name = 'ValidationError';
      error.code = 11000;
      error.statusCode = 500;

      // Act
      errorHandler(error, req, res, next);

      // Assert - Both ValidationError (400) and duplicate (409) checks run
      // Since statusCode is reassigned multiple times, the last check wins
      expect(res.status).toHaveBeenCalledWith(409); // Duplicate check runs last
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'DUPLICATE_ERROR',
          message: 'Дублікат запису в базі даних'
        }
      });
    });

    it('should handle error with very long message', () => {
      // Arrange
      const longMessage = 'A'.repeat(10000);
      const error = new AppError(longMessage, 400);

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'ERROR',
          message: longMessage
        }
      });
    });

    it('should handle error with special characters in message', () => {
      // Arrange
      const error = new AppError('Error with <script>alert("XSS")</script>', 400);

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'ERROR',
          message: 'Error with <script>alert("XSS")</script>'
        }
      });
    });
  });

  describe('Error Handler Priority Order', () => {
    it('should check ValidationError before other checks', () => {
      // Arrange
      const error = new Error('Validation error');
      error.name = 'ValidationError';
      error.statusCode = 500; // Should be overridden

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400); // ValidationError handler sets 400
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Помилка валідації даних'
        }
      });
    });

    it('should prioritize specific error handlers over default 500', () => {
      // Arrange
      const error = new Error('jwt expired');
      error.name = 'TokenExpiredError';
      // No statusCode set, would default to 500 if not handled

      // Act
      errorHandler(error, req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Токен застарів'
        }
      });
    });
  });
});
