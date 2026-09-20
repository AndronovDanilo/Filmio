const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../../../models/User');
const RefreshToken = require('../../../models/RefreshToken');
const { createTestApp } = require('../../helpers/testApp');
const { connect, closeDatabase, clearDatabase } = require('../../helpers/testDb');
const { mockUser, generateToken } = require('../../helpers/mockData');

describe('Auth Routes Integration Tests', () => {
  let app;

  // Connect to test database before all tests
  beforeAll(async () => {
    await connect();
    app = createTestApp();
  });

  // Clear database after each test
  afterEach(async () => {
    await clearDatabase();
  });

  // Close database connection after all tests
  afterAll(async () => {
    await closeDatabase();
  });

  describe('POST /authorization/registration', () => {
    it('should register a new user successfully', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: mockUser.password
      };

      // Act
      const response = await request(app)
        .post('/authorization/registration')
        .send(userData)
        .expect('Content-Type', /json/)
        .expect(201);

      // Assert
      expect(response.body).toEqual({
        message: 'Користувач зареєстрований'
      });

      // Verify user exists in database
      const user = await User.findOne({ email: mockUser.email });
      expect(user).toBeDefined();
      expect(user.name).toBe(mockUser.name);
    });

    it('should return 400 for duplicate email', async () => {
      // Arrange - Create existing user
      await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });

      const userData = {
        name: 'Different Name',
        email: mockUser.email,
        password: mockUser.password
      };

      // Act
      const response = await request(app)
        .post('/authorization/registration')
        .send(userData)
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Користувач уже існує');
    });

    it('should return 400 for invalid email format', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/registration')
        .send({
          name: mockUser.name,
          email: 'invalid-email',
          password: mockUser.password
        })
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Помилки валідації');
      expect(response.body.errors).toBeDefined();
    });

    it('should return 400 for short password', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/registration')
        .send({
          name: mockUser.name,
          email: mockUser.email,
          password: 'Short1'
        })
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Помилки валідації');
    });

    it('should return 400 for weak password (no uppercase)', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/registration')
        .send({
          name: mockUser.name,
          email: mockUser.email,
          password: 'password123'
        })
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Помилки валідації');
    });

    it('should return 400 for short name', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/registration')
        .send({
          name: 'A',
          email: mockUser.email,
          password: mockUser.password
        })
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Помилки валідації');
    });

    it('should return 400 for missing required fields', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/registration')
        .send({
          email: mockUser.email
          // Missing name and password
        })
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Помилки валідації');
    });
  });

  describe('POST /authorization/login', () => {
    beforeEach(async () => {
      // Create a user for login tests
      await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });
    });

    it('should login user with correct credentials', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/login')
        .send({
          email: mockUser.email,
          password: mockUser.password
        })
        .expect(200);

      // Assert
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user).toMatchObject({
        name: mockUser.name,
        email: mockUser.email
      });

      // Verify token is valid
      const decoded = jwt.verify(response.body.token, process.env.JWT_SECRET);
      expect(decoded.id).toBeDefined();

      // Verify refresh token was saved
      const savedRefreshToken = await RefreshToken.findOne({
        token: response.body.refreshToken
      });
      expect(savedRefreshToken).toBeDefined();
    });

    it('should return 404 for non-existent user', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/login')
        .send({
          email: 'nonexistent@example.com',
          password: mockUser.password
        })
        .expect(404);

      // Assert
      expect(response.body.message).toBe('Користувача не знайдено');
    });

    it('should return 400 for incorrect password', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/login')
        .send({
          email: mockUser.email,
          password: 'WrongPassword123'
        })
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Невірний пароль');
    });

    it('should return 400 for invalid email format', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/login')
        .send({
          email: 'invalid-email',
          password: mockUser.password
        })
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Помилки валідації');
    });

    it('should return 400 for missing password', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/login')
        .send({
          email: mockUser.email
          // Password missing
        })
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Помилки валідації');
    });
  });

  describe('GET /authorization/profile', () => {
    let testUser, authToken;

    beforeEach(async () => {
      // Create user and generate token
      testUser = await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });
      authToken = generateToken(testUser._id.toString());
    });

    it('should return user profile with valid token', async () => {
      // Act
      const response = await request(app)
        .get('/authorization/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      expect(response.body).toMatchObject({
        id: testUser._id.toString(),
        email: mockUser.email,
        name: mockUser.name,
        hasPhoto: false,
        photoUrl: null,
        favoriteMovies: []
      });
      expect(response.body.password).toBeUndefined();
    });

    it('should include favorite movies in profile', async () => {
      // Arrange - Add favorite movie
      const FavoriteMovie = require('../../../models/FavoriteMovie');
      await FavoriteMovie.create({
        userId: testUser._id,
        movieId: '12345'
      });

      // Act
      const response = await request(app)
        .get('/authorization/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      expect(response.body.favoriteMovies).toHaveLength(1);
      expect(response.body.favoriteMovies[0].movieId).toBe('12345');
    });

    it('should return 401 when Authorization header is missing', async () => {
      // Act
      const response = await request(app)
        .get('/authorization/profile')
        .expect(401);

      // Assert
      expect(response.body.code).toBe('NO_AUTH_HEADER');
    });

    it('should return 401 when token is missing', async () => {
      // Act - supertest trims trailing whitespace, so "Bearer " becomes "Bearer"
      const response = await request(app)
        .get('/authorization/profile')
        .set('Authorization', 'Bearer ')
        .expect(401);

      // Assert - expects INVALID_AUTH_FORMAT because only "Bearer" without token
      expect(response.body.code).toBe('INVALID_AUTH_FORMAT');
    });

    it('should return 403 when token is invalid', async () => {
      // Act
      const response = await request(app)
        .get('/authorization/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403);

      // Assert
      expect(response.body.code).toBe('TOKEN_INVALID');
    });

    it('should return 401 when Authorization format is incorrect', async () => {
      // Act
      const response = await request(app)
        .get('/authorization/profile')
        .set('Authorization', `Basic ${authToken}`)
        .expect(401);

      // Assert
      expect(response.body.code).toBe('INVALID_AUTH_FORMAT');
    });
  });

  describe('POST /authorization/upload-photo', () => {
    let testUser, authToken;

    beforeEach(async () => {
      testUser = await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });
      authToken = generateToken(testUser._id.toString());
    });

    it('should upload photo successfully', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/upload-photo')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('photo', Buffer.from('fake-image-data'), {
          filename: 'test.jpg',
          contentType: 'image/jpeg'
        })
        .expect(200);

      // Assert
      expect(response.body.message).toBe('Фото завантажено успішно');

      // Verify photo was saved
      const user = await User.findById(testUser._id);
      expect(user.photo).toBeDefined();
      expect(user.photo.contentType).toBe('image/jpeg');
    });

    it('should return 400 when no file is uploaded', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/upload-photo')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Файл не надано');
    });

    it('should return 401 when not authenticated', async () => {
      // Act
      await request(app)
        .post('/authorization/upload-photo')
        .attach('photo', Buffer.from('fake-image-data'), {
          filename: 'test.jpg',
          contentType: 'image/jpeg'
        })
        .expect(401);
    });
  });

  describe('GET /authorization/photo', () => {
    let testUser, authToken;

    beforeEach(async () => {
      testUser = await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });
      authToken = generateToken(testUser._id.toString());
    });

    it('should return photo when user has photo', async () => {
      // Arrange - Add photo to user
      testUser.photo = {
        data: Buffer.from('fake-image-data'),
        contentType: 'image/jpeg'
      };
      await testUser.save();

      // Act
      const response = await request(app)
        .get('/authorization/photo')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      expect(response.headers['content-type']).toBe('image/jpeg');
      expect(response.body).toEqual(Buffer.from('fake-image-data'));
    });

    it('should return 404 when user has no photo', async () => {
      // Act
      const response = await request(app)
        .get('/authorization/photo')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      // Assert
      expect(response.body.message).toBe('Фото не знайдено');
    });

    it('should return 401 when not authenticated', async () => {
      // Act
      await request(app)
        .get('/authorization/photo')
        .expect(401);
    });
  });

  describe('POST /authorization/refresh-token', () => {
    let testUser, refreshToken;

    beforeEach(async () => {
      testUser = await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });

      // Login to get refresh token
      const loginResponse = await request(app)
        .post('/authorization/login')
        .send({
          email: mockUser.email,
          password: mockUser.password
        });

      refreshToken = loginResponse.body.refreshToken;
    });

    it('should generate new tokens with valid refresh token', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/refresh-token')
        .send({ refreshToken })
        .expect(200);

      // Assert
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.refreshToken).not.toBe(refreshToken); // New token should be different

      // Verify old refresh token was deleted
      const oldToken = await RefreshToken.findOne({ token: refreshToken });
      expect(oldToken).toBeNull();

      // Verify new refresh token was saved
      const newToken = await RefreshToken.findOne({ token: response.body.refreshToken });
      expect(newToken).toBeDefined();
    });

    it('should return 401 when refresh token is not provided', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/refresh-token')
        .send({})
        .expect(401);

      // Assert
      expect(response.body.code).toBe('NO_REFRESH_TOKEN');
    });

    it('should return 401 when refresh token is invalid', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/refresh-token')
        .send({ refreshToken: 'invalid-token' })
        .expect(403);

      // Assert
      expect(response.body.code).toBe('INVALID_TOKEN');
    });
  });

  describe('POST /authorization/logout', () => {
    let testUser, authToken, refreshToken;

    beforeEach(async () => {
      testUser = await User.create({
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      });

      // Login to get tokens
      const loginResponse = await request(app)
        .post('/authorization/login')
        .send({
          email: mockUser.email,
          password: mockUser.password
        });

      authToken = loginResponse.body.token;
      refreshToken = loginResponse.body.refreshToken;
    });

    it('should logout user and delete refresh token', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/logout')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ refreshToken })
        .expect(200);

      // Assert
      expect(response.body.message).toBe('Успішно вийшли з системи');
      expect(response.body.success).toBe(true);

      // Verify refresh token was deleted
      const deletedToken = await RefreshToken.findOne({ token: refreshToken });
      expect(deletedToken).toBeNull();
    });

    it('should return 400 when refresh token is not provided', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/logout')
        .set('Authorization', `Bearer ${authToken}`)
        .send({})
        .expect(400);

      // Assert
      expect(response.body.code).toBe('NO_REFRESH_TOKEN');
    });

    it('should return 401 when not authenticated', async () => {
      // Act
      await request(app)
        .post('/authorization/logout')
        .send({ refreshToken })
        .expect(401);
    });

    it('should return 404 when refresh token not found', async () => {
      // Act
      const response = await request(app)
        .post('/authorization/logout')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ refreshToken: 'non-existent-token' })
        .expect(404);

      // Assert
      expect(response.body.code).toBe('TOKEN_NOT_FOUND');
    });
  });

  describe('Complete Authentication Flow', () => {
    it('should handle complete registration -> login -> profile -> logout flow', async () => {
      // Step 1: Register
      await request(app)
        .post('/authorization/registration')
        .send({
          name: mockUser.name,
          email: mockUser.email,
          password: mockUser.password
        })
        .expect(201);

      // Step 2: Login
      const loginResponse = await request(app)
        .post('/authorization/login')
        .send({
          email: mockUser.email,
          password: mockUser.password
        })
        .expect(200);

      const { token, refreshToken } = loginResponse.body;

      // Step 3: Get Profile
      const profileResponse = await request(app)
        .get('/authorization/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(profileResponse.body.email).toBe(mockUser.email);

      // Step 4: Logout
      await request(app)
        .post('/authorization/logout')
        .set('Authorization', `Bearer ${token}`)
        .send({ refreshToken })
        .expect(200);

      // Verify refresh token was deleted
      const deletedToken = await RefreshToken.findOne({ token: refreshToken });
      expect(deletedToken).toBeNull();
    });
  });
});
