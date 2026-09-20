const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../../models/User');
const RefreshToken = require('../../../models/RefreshToken');
const authController = require('../../../controllers/authController');
const { connect, closeDatabase, clearDatabase } = require('../../helpers/testDb');
const {
  mockUser,
  mockUser2,
  generateToken,
  generateRefreshToken,
  createMockImageFile
} = require('../../helpers/mockData');

describe('authController', () => {
  let req, res;

  // Connect to the test database before all tests
  beforeAll(async () => {
    await connect();
  });

  // Clear database after each test
  afterEach(async () => {
    await clearDatabase();
    jest.clearAllMocks();
  });

  // Close database connection after all tests
  afterAll(async () => {
    await closeDatabase();
  });

  // Mock request and response objects before each test
  beforeEach(() => {
    req = {
      body: {},
      params: {},
      userId: null,
      file: null
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis()
    };
  });

  // Helper function to run validators and handler
  const runValidatorsAndHandler = async (middlewareArray, req, res) => {
    // Run all validators first
    for (let i = 0; i < middlewareArray.length - 1; i++) {
      await middlewareArray[i].run(req);
    }
    // Then run the actual handler
    await middlewareArray[middlewareArray.length - 1](req, res);
  };

  describe('register', () => {
    it('should register a new user with valid data', async () => {
      // Arrange
      req.body = {
        name: mockUser.name,
        email: mockUser.email,
        password: mockUser.password
      };

      // Act
      await runValidatorsAndHandler(authController.register, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Користувач зареєстрований'
      });

      // Verify user was created in database
      const user = await User.findOne({ email: mockUser.email });
      expect(user).toBeDefined();
      expect(user.name).toBe(mockUser.name);
      expect(user.email).toBe(mockUser.email.toLowerCase());

      // Verify password was hashed
      const isPasswordHashed = await bcrypt.compare(mockUser.password, user.password);
      expect(isPasswordHashed).toBe(true);
    });

    it('should return 400 if user already exists', async () => {
      // Arrange - Create existing user
      await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });

      req.body = {
        name: 'Different Name',
        email: mockUser.email, // Same email
        password: mockUser.password
      };

      // Act
      await runValidatorsAndHandler(authController.register, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Користувач уже існує'
      });
    });

    it('should return 400 with validation errors for invalid email', async () => {
      // Arrange
      req.body = {
        name: mockUser.name,
        email: 'invalid-email',
        password: mockUser.password
      };

      // Manually run validators
      const validationPromises = authController.register
        .slice(0, -1)
        .map(validator => validator.run(req));
      await Promise.all(validationPromises);

      // Act
      await authController.register[authController.register.length - 1](req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилки валідації',
          errors: expect.any(Array)
        })
      );
    });

    it('should return 400 with validation errors for short password', async () => {
      // Arrange
      req.body = {
        name: mockUser.name,
        email: mockUser.email,
        password: 'Short1' // Less than 8 characters
      };

      // Manually run validators
      const validationPromises = authController.register
        .slice(0, -1)
        .map(validator => validator.run(req));
      await Promise.all(validationPromises);

      // Act
      await authController.register[authController.register.length - 1](req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилки валідації'
        })
      );
    });

    it('should return 400 with validation errors for weak password', async () => {
      // Arrange
      req.body = {
        name: mockUser.name,
        email: mockUser.email,
        password: 'password123' // Missing uppercase
      };

      // Manually run validators
      const validationPromises = authController.register
        .slice(0, -1)
        .map(validator => validator.run(req));
      await Promise.all(validationPromises);

      // Act
      await authController.register[authController.register.length - 1](req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилки валідації'
        })
      );
    });

    it('should return 400 with validation errors for short name', async () => {
      // Arrange
      req.body = {
        name: 'A', // Less than 2 characters
        email: mockUser.email,
        password: mockUser.password
      };

      // Manually run validators
      const validationPromises = authController.register
        .slice(0, -1)
        .map(validator => validator.run(req));
      await Promise.all(validationPromises);

      // Act
      await authController.register[authController.register.length - 1](req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилки валідації'
        })
      );
    });

    it('should hash password with bcrypt before saving', async () => {
      // Arrange
      req.body = {
        name: mockUser.name,
        email: mockUser.email,
        password: mockUser.password
      };

      // Act
      await runValidatorsAndHandler(authController.register, req, res);

      // Assert
      const user = await User.findOne({ email: mockUser.email });
      expect(user.password).not.toBe(mockUser.password); // Password should be hashed
      expect(user.password.length).toBeGreaterThan(50); // Bcrypt hashes are long

      // Verify it's a valid bcrypt hash
      const isValid = await bcrypt.compare(mockUser.password, user.password);
      expect(isValid).toBe(true);
    });
  });

  describe('login', () => {
    beforeEach(async () => {
      // Create a user for login tests
      await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });
    });

    it('should login user with correct credentials', async () => {
      // Arrange
      req.body = {
        email: mockUser.email,
        password: mockUser.password
      };

      // Act
      await runValidatorsAndHandler(authController.login, req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          token: expect.any(String),
          refreshToken: expect.any(String),
          user: expect.objectContaining({
            id: expect.any(Object),
            name: mockUser.name,
            email: mockUser.email
          })
        })
      );

      // Verify tokens are valid JWTs
      const response = res.json.mock.calls[0][0];
      const decodedAccessToken = jwt.verify(response.token, process.env.JWT_SECRET);
      expect(decodedAccessToken.id).toBeDefined();

      // Verify refresh token was saved to database
      const savedRefreshToken = await RefreshToken.findOne({ token: response.refreshToken });
      expect(savedRefreshToken).toBeDefined();
    });

    it('should return 404 if user does not exist', async () => {
      // Arrange
      req.body = {
        email: 'nonexistent@example.com',
        password: mockUser.password
      };

      // Act
      await runValidatorsAndHandler(authController.login, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Користувача не знайдено'
      });
    });

    it('should return 400 if password is incorrect', async () => {
      // Arrange
      req.body = {
        email: mockUser.email,
        password: 'WrongPassword123'
      };

      // Act
      await runValidatorsAndHandler(authController.login, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Невірний пароль'
      });
    });

    it('should return 400 with validation errors for invalid email format', async () => {
      // Arrange
      req.body = {
        email: 'invalid-email',
        password: mockUser.password
      };

      // Manually run validators
      const validationPromises = authController.login
        .slice(0, -1)
        .map(validator => validator.run(req));
      await Promise.all(validationPromises);

      // Act
      await authController.login[authController.login.length - 1](req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилки валідації'
        })
      );
    });

    it('should generate access token with 15m expiration', async () => {
      // Arrange
      req.body = {
        email: mockUser.email,
        password: mockUser.password
      };

      // Act
      await runValidatorsAndHandler(authController.login, req, res);

      // Assert
      const response = res.json.mock.calls[0][0];
      const decoded = jwt.decode(response.token);
      const expiresIn = decoded.exp - decoded.iat;
      expect(expiresIn).toBe(15 * 60); // 15 minutes in seconds
    });

    it('should generate refresh token with 7d expiration', async () => {
      // Arrange
      req.body = {
        email: mockUser.email,
        password: mockUser.password
      };

      // Act
      await runValidatorsAndHandler(authController.login, req, res);

      // Assert
      const response = res.json.mock.calls[0][0];
      const decoded = jwt.decode(response.refreshToken);
      const expiresIn = decoded.exp - decoded.iat;
      expect(expiresIn).toBe(7 * 24 * 60 * 60); // 7 days in seconds
    });
  });

  describe('getProfile', () => {
    let testUser;

    beforeEach(async () => {
      // Create a test user
      testUser = await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });
      req.userId = testUser._id.toString();
    });

    it('should return user profile with favorite movies', async () => {
      // Arrange
      const FavoriteMovie = require('../../../models/FavoriteMovie');
      await FavoriteMovie.create({
        userId: testUser._id,
        movieId: '12345'
      });

      // Act
      await authController.getProfile(req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          id: testUser._id,
          email: mockUser.email,
          name: mockUser.name,
          hasPhoto: false,
          photoUrl: null,
          favoriteMovies: expect.arrayContaining([
            expect.objectContaining({
              movieId: '12345'
            })
          ])
        })
      );
    });

    it('should not include password in profile response', async () => {
      // Act
      await authController.getProfile(req, res);

      // Assert
      const response = res.json.mock.calls[0][0];
      expect(response.password).toBeUndefined();
    });

    it('should return hasPhoto true when user has photo', async () => {
      // Arrange
      testUser.photo = {
        data: Buffer.from('fake-image'),
        contentType: 'image/jpeg'
      };
      await testUser.save();

      // Act
      await authController.getProfile(req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          hasPhoto: true,
          photoUrl: '/authorization/photo'
        })
      );
    });

    it('should return 404 if user not found', async () => {
      // Arrange
      req.userId = '507f1f77bcf86cd799439011'; // Non-existent user ID

      // Act
      await authController.getProfile(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Користувача не знайдено'
      });
    });
  });

  describe('uploadPhoto', () => {
    let testUser;

    beforeEach(async () => {
      testUser = await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });
      req.userId = testUser._id.toString();
    });

    it('should upload photo successfully with valid JPEG file', async () => {
      // Arrange
      req.file = createMockImageFile('image/jpeg', 2 * 1024 * 1024); // 2MB

      // Act
      await authController.uploadPhoto[1](req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        message: 'Фото завантажено успішно'
      });

      // Verify photo was saved to database
      const updatedUser = await User.findById(testUser._id);
      expect(updatedUser.photo).toBeDefined();
      expect(updatedUser.photo.data).toBeInstanceOf(Buffer);
      expect(updatedUser.photo.contentType).toBe('image/jpeg');
    });

    it('should upload photo successfully with valid PNG file', async () => {
      // Arrange
      req.file = createMockImageFile('image/png', 1 * 1024 * 1024); // 1MB

      // Act
      await authController.uploadPhoto[1](req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        message: 'Фото завантажено успішно'
      });

      const updatedUser = await User.findById(testUser._id);
      expect(updatedUser.photo.contentType).toBe('image/png');
    });

    it('should return 400 if no file is provided', async () => {
      // Arrange
      req.file = null;

      // Act
      await authController.uploadPhoto[1](req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Файл не надано'
      });
    });

    it('should return 400 if file size exceeds 5MB', async () => {
      // Arrange
      req.file = createMockImageFile('image/jpeg', 6 * 1024 * 1024); // 6MB

      // Act
      await authController.uploadPhoto[1](req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Файл занадто великий. Максимальний розмір: 5MB'
      });
    });

    it('should return 400 if file type is not allowed', async () => {
      // Arrange
      req.file = createMockImageFile('image/svg+xml', 1 * 1024 * 1024);

      // Act
      await authController.uploadPhoto[1](req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Недозволений тип файлу. Дозволені: JPEG, PNG, JPG, WEBP'
      });
    });

    it('should return 404 if user not found', async () => {
      // Arrange
      req.userId = '507f1f77bcf86cd799439011'; // Non-existent user
      req.file = createMockImageFile('image/jpeg', 1 * 1024 * 1024);

      // Act
      await authController.uploadPhoto[1](req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Користувача не знайдено'
      });
    });

    it('should replace existing photo when uploading new one', async () => {
      // Arrange - Upload first photo
      req.file = createMockImageFile('image/jpeg', 1 * 1024 * 1024);
      await authController.uploadPhoto[1](req, res);

      // Act - Upload second photo
      req.file = createMockImageFile('image/png', 2 * 1024 * 1024);
      await authController.uploadPhoto[1](req, res);

      // Assert
      const updatedUser = await User.findById(testUser._id);
      expect(updatedUser.photo.contentType).toBe('image/png');
    });
  });

  describe('getPhoto', () => {
    let testUser;

    beforeEach(async () => {
      testUser = await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });
      req.userId = testUser._id.toString();
    });

    it('should return photo when user has photo', async () => {
      // Arrange
      const photoBuffer = Buffer.from('fake-image-data');
      testUser.photo = {
        data: photoBuffer,
        contentType: 'image/jpeg'
      };
      await testUser.save();

      // Act
      await authController.getPhoto(req, res);

      // Assert
      expect(res.set).toHaveBeenCalledWith('Content-Type', 'image/jpeg');
      // Buffer comparison needs to check if the call was made with a Buffer
      const sendCall = res.send.mock.calls[0][0];
      expect(Buffer.isBuffer(sendCall)).toBe(true);
      expect(sendCall.toString()).toBe(photoBuffer.toString());
    });

    it('should return 404 if user has no photo', async () => {
      // Act
      await authController.getPhoto(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Фото не знайдено'
      });
    });

    it('should return 404 if user not found', async () => {
      // Arrange
      req.userId = '507f1f77bcf86cd799439011';

      // Act
      await authController.getPhoto(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Фото не знайдено'
      });
    });
  });

  describe('refreshToken', () => {
    let testUser, validRefreshToken;

    beforeEach(async () => {
      testUser = await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });

      validRefreshToken = generateRefreshToken(testUser._id.toString());

      // Save refresh token to database
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);
      await RefreshToken.create({
        userId: testUser._id,
        token: validRefreshToken,
        expiresAt
      });
    });

    it('should generate new tokens with valid refresh token', async () => {
      // Arrange
      req.body = { refreshToken: validRefreshToken };

      // Act
      await authController.refreshToken(req, res);

      // Assert
      expect(res.json).toHaveBeenCalled();

      const response = res.json.mock.calls[0][0];

      expect(response).toMatchObject({
        token: expect.any(String),
        refreshToken: expect.any(String)
      });

      // Verify new refresh token was saved
      const newToken = await RefreshToken.findOne({ token: response.refreshToken });
      expect(newToken).toBeDefined();

      // Note: Old token should be deleted by the rotation logic
      // But we'll verify the new token is different
      expect(response.refreshToken).not.toBe(validRefreshToken);
    });

    it('should return 401 if refresh token not provided', async () => {
      // Arrange
      req.body = {};

      // Act
      await authController.refreshToken(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Refresh token не надано',
        code: 'NO_REFRESH_TOKEN'
      });
    });

    it('should return 401 if refresh token not found in database', async () => {
      // Arrange
      const unknownToken = generateRefreshToken(testUser._id.toString());
      req.body = { refreshToken: unknownToken };

      // Act
      await authController.refreshToken(req, res);

      // Assert
      expect(res.status).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalled();

      const response = res.json.mock.calls[0][0];

      // Token is valid JWT but not in database, should return 401
      expect(res.status).toHaveBeenCalledWith(401);
      expect(response.code).toBe('INVALID_REFRESH_TOKEN');
    });

    it('should return 403 if user not found', async () => {
      // Arrange
      await User.findByIdAndDelete(testUser._id);
      req.body = { refreshToken: validRefreshToken };

      // Act
      await authController.refreshToken(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Користувача не знайдено',
        code: 'USER_NOT_FOUND'
      });
    });
  });

  describe('logout', () => {
    let testUser, validRefreshToken;

    beforeEach(async () => {
      testUser = await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });
      req.userId = testUser._id.toString();

      validRefreshToken = generateRefreshToken(testUser._id.toString());
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);
      await RefreshToken.create({
        userId: testUser._id,
        token: validRefreshToken,
        expiresAt
      });
    });

    it('should logout user and delete refresh token', async () => {
      // Arrange
      req.body = { refreshToken: validRefreshToken };

      // Act
      await authController.logout(req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        message: 'Успішно вийшли з системи',
        success: true
      });

      // Verify token was deleted from database
      const deletedToken = await RefreshToken.findOne({ token: validRefreshToken });
      expect(deletedToken).toBeNull();
    });

    it('should return 400 if refresh token not provided', async () => {
      // Arrange
      req.body = {};

      // Act
      await authController.logout(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Refresh token не надано',
        code: 'NO_REFRESH_TOKEN'
      });
    });

    it('should return 404 if refresh token not found', async () => {
      // Arrange
      req.body = { refreshToken: 'non-existent-token' };

      // Act
      await authController.logout(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Refresh token не знайдено',
        code: 'TOKEN_NOT_FOUND'
      });
    });
  });
});
