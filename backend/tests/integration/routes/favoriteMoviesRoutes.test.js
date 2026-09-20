const request = require('supertest');
const User = require('../../../models/User');
const FavoriteMovie = require('../../../models/FavoriteMovie');
const { createTestApp } = require('../../helpers/testApp');
const { connect, closeDatabase, clearDatabase } = require('../../helpers/testDb');
const { mockUser, mockMovie, mockMovie2, generateToken } = require('../../helpers/mockData');

describe('Favorite Movies Routes Integration Tests', () => {
  let app, testUser, authToken;

  // Connect to test database before all tests
  beforeAll(async () => {
    await connect();
    app = createTestApp();
  });

  // Create test user before each test
  beforeEach(async () => {
    await clearDatabase();

    testUser = await User.create({
      name: mockUser.name,
      email: mockUser.email,
      password: await mockUser.hashedPassword()
    });

    authToken = generateToken(testUser._id.toString());
  });

  // Clear database after each test
  afterEach(async () => {
    await clearDatabase();
  });

  // Close database connection after all tests
  afterAll(async () => {
    await closeDatabase();
  });

  describe('POST /favorites', () => {
    it('should add movie to favorites successfully', async () => {
      // Act
      const response = await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ movieId: mockMovie.movieId })
        .expect(201);

      // Assert
      expect(response.body).toMatchObject({
        message: 'Фільм додано до улюблених',
        movie: {
          movieId: mockMovie.movieId,
          addedAt: expect.any(String)
        }
      });

      // Verify in database
      const favorite = await FavoriteMovie.findOne({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      expect(favorite).toBeDefined();
    });

    it('should handle duplicate favorites (upsert)', async () => {
      // Arrange - Add movie first time
      await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ movieId: mockMovie.movieId })
        .expect(201);

      // Act - Add same movie again
      const response = await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ movieId: mockMovie.movieId })
        .expect(201);

      // Assert
      expect(response.body.message).toBe('Фільм додано до улюблених');

      // Verify only one favorite exists
      const favorites = await FavoriteMovie.find({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      expect(favorites).toHaveLength(1);
    });

    it('should return 400 when movieId is missing', async () => {
      // Act
      const response = await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({})
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Помилки валідації');
      expect(response.body.errors).toBeDefined();
    });

    it('should return 400 when movieId is not a string', async () => {
      // Act
      const response = await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ movieId: 12345 })
        .expect(400);

      // Assert
      expect(response.body.message).toBe('Помилки валідації');
    });

    it('should return 401 when not authenticated', async () => {
      // Act
      const response = await request(app)
        .post('/favorites')
        .send({ movieId: mockMovie.movieId })
        .expect(401);

      // Assert
      expect(response.body.code).toBe('NO_AUTH_HEADER');
    });

    it('should return 403 when token is invalid', async () => {
      // Act
      const response = await request(app)
        .post('/favorites')
        .set('Authorization', 'Bearer invalid-token')
        .send({ movieId: mockMovie.movieId })
        .expect(403);

      // Assert
      expect(response.body.code).toBe('TOKEN_INVALID');
    });

    it('should allow different users to favorite the same movie', async () => {
      // Arrange - Create second user
      const user2 = await User.create({
        name: 'User Two',
        email: 'user2@example.com',
        password: await mockUser.hashedPassword()
      });
      const token2 = generateToken(user2._id.toString());

      // Act - Add movie to first user's favorites
      await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ movieId: mockMovie.movieId })
        .expect(201);

      // Add same movie to second user's favorites
      await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${token2}`)
        .send({ movieId: mockMovie.movieId })
        .expect(201);

      // Assert - Both favorites should exist
      const favorites = await FavoriteMovie.find({ movieId: mockMovie.movieId });
      expect(favorites).toHaveLength(2);
    });
  });

  describe('DELETE /favorites/:movieId', () => {
    beforeEach(async () => {
      // Add a favorite movie before each test
      await FavoriteMovie.create({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
    });

    it('should remove movie from favorites successfully', async () => {
      // Act
      const response = await request(app)
        .delete(`/favorites/${mockMovie.movieId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      expect(response.body.message).toBe('Фільм видалено з улюблених');

      // Verify removed from database
      const favorite = await FavoriteMovie.findOne({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      expect(favorite).toBeNull();
    });

    it('should return 404 when movie not in favorites', async () => {
      // Act
      const response = await request(app)
        .delete('/favorites/non-existent-movie')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      // Assert
      expect(response.body.message).toBe('Фільм не знайдено в улюблених');
    });

    it('should return 401 when not authenticated', async () => {
      // Act
      await request(app)
        .delete(`/favorites/${mockMovie.movieId}`)
        .expect(401);
    });

    it('should only remove favorite for authenticated user', async () => {
      // Arrange - Create second user with same favorite
      const user2 = await User.create({
        name: 'User Two',
        email: 'user2@example.com',
        password: await mockUser.hashedPassword()
      });
      await FavoriteMovie.create({
        userId: user2._id,
        movieId: mockMovie.movieId
      });

      // Act - Remove favorite for first user
      await request(app)
        .delete(`/favorites/${mockMovie.movieId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert - First user's favorite removed
      const user1Favorite = await FavoriteMovie.findOne({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      expect(user1Favorite).toBeNull();

      // Second user's favorite still exists
      const user2Favorite = await FavoriteMovie.findOne({
        userId: user2._id,
        movieId: mockMovie.movieId
      });
      expect(user2Favorite).toBeDefined();
    });

    it('should handle removing already removed favorite', async () => {
      // Arrange - Remove once
      await request(app)
        .delete(`/favorites/${mockMovie.movieId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Act - Try to remove again
      const response = await request(app)
        .delete(`/favorites/${mockMovie.movieId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      // Assert
      expect(response.body.message).toBe('Фільм не знайдено в улюблених');
    });
  });

  describe('GET /favorites', () => {
    beforeEach(async () => {
      // Add multiple favorites
      await FavoriteMovie.create([
        {
          userId: testUser._id,
          movieId: mockMovie.movieId,
          addedAt: new Date('2024-01-01')
        },
        {
          userId: testUser._id,
          movieId: mockMovie2.movieId,
          addedAt: new Date('2024-01-02')
        }
      ]);
    });

    it('should return all favorite movies for user', async () => {
      // Act
      const response = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      expect(response.body.favoriteMovies).toHaveLength(2);
      expect(response.body.favoriteMovies).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ movieId: mockMovie.movieId }),
          expect.objectContaining({ movieId: mockMovie2.movieId })
        ])
      );
    });

    it('should return favorites sorted by addedAt descending (newest first)', async () => {
      // Act
      const response = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      expect(response.body.favoriteMovies[0].movieId).toBe(mockMovie2.movieId);
      expect(response.body.favoriteMovies[1].movieId).toBe(mockMovie.movieId);
    });

    it('should return empty array when user has no favorites', async () => {
      // Arrange - Clear all favorites
      await FavoriteMovie.deleteMany({ userId: testUser._id });

      // Act
      const response = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      expect(response.body.favoriteMovies).toEqual([]);
    });

    it('should return 401 when not authenticated', async () => {
      // Act
      await request(app)
        .get('/favorites')
        .expect(401);
    });

    it('should only return favorites for authenticated user', async () => {
      // Arrange - Create second user with favorites
      const user2 = await User.create({
        name: 'User Two',
        email: 'user2@example.com',
        password: await mockUser.hashedPassword()
      });
      await FavoriteMovie.create({
        userId: user2._id,
        movieId: '99999'
      });

      // Act
      const response = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      expect(response.body.favoriteMovies).toHaveLength(2);
      expect(response.body.favoriteMovies.every(f => f.movieId !== '99999')).toBe(true);
    });

    it('should include movieId and addedAt in response', async () => {
      // Act
      const response = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      const favorite = response.body.favoriteMovies[0];
      expect(favorite).toHaveProperty('movieId');
      expect(favorite).toHaveProperty('addedAt');
      expect(favorite).not.toHaveProperty('userId');
      expect(favorite).not.toHaveProperty('_id');
    });
  });

  describe('GET /favorites/check/:movieId', () => {
    beforeEach(async () => {
      // Add one favorite
      await FavoriteMovie.create({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
    });

    it('should return true when movie is favorited', async () => {
      // Act
      const response = await request(app)
        .get(`/favorites/check/${mockMovie.movieId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      expect(response.body.isFavorite).toBe(true);
    });

    it('should return false when movie is not favorited', async () => {
      // Act
      const response = await request(app)
        .get('/favorites/check/non-existent-movie')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Assert
      expect(response.body.isFavorite).toBe(false);
    });

    it('should return 401 when not authenticated', async () => {
      // Act
      await request(app)
        .get(`/favorites/check/${mockMovie.movieId}`)
        .expect(401);
    });

    it('should check favorite status only for authenticated user', async () => {
      // Arrange - Create second user without this favorite
      const user2 = await User.create({
        name: 'User Two',
        email: 'user2@example.com',
        password: await mockUser.hashedPassword()
      });
      const token2 = generateToken(user2._id.toString());

      // Act
      const response = await request(app)
        .get(`/favorites/check/${mockMovie.movieId}`)
        .set('Authorization', `Bearer ${token2}`)
        .expect(200);

      // Assert - Should return false for user2
      expect(response.body.isFavorite).toBe(false);
    });
  });

  describe('Complete Favorites Flow', () => {
    it('should handle add -> check -> list -> remove -> check flow', async () => {
      // Step 1: Add movie to favorites
      await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ movieId: mockMovie.movieId })
        .expect(201);

      // Step 2: Check if movie is favorited
      let checkResponse = await request(app)
        .get(`/favorites/check/${mockMovie.movieId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(checkResponse.body.isFavorite).toBe(true);

      // Step 3: List all favorites
      let listResponse = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(listResponse.body.favoriteMovies).toHaveLength(1);
      expect(listResponse.body.favoriteMovies[0].movieId).toBe(mockMovie.movieId);

      // Step 4: Remove movie from favorites
      await request(app)
        .delete(`/favorites/${mockMovie.movieId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Step 5: Check again - should be false now
      checkResponse = await request(app)
        .get(`/favorites/check/${mockMovie.movieId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(checkResponse.body.isFavorite).toBe(false);

      // Step 6: List should be empty
      listResponse = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(listResponse.body.favoriteMovies).toEqual([]);
    });

    it('should handle multiple favorites correctly', async () => {
      // Add multiple movies
      await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ movieId: mockMovie.movieId })
        .expect(201);

      await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ movieId: mockMovie2.movieId })
        .expect(201);

      // List all
      const listResponse = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(listResponse.body.favoriteMovies).toHaveLength(2);

      // Remove one
      await request(app)
        .delete(`/favorites/${mockMovie.movieId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // List should have one remaining
      const updatedListResponse = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(updatedListResponse.body.favoriteMovies).toHaveLength(1);
      expect(updatedListResponse.body.favoriteMovies[0].movieId).toBe(mockMovie2.movieId);
    });
  });

  describe('Authorization and User Isolation', () => {
    it('should prevent users from accessing each other\'s favorites', async () => {
      // Arrange - Create two users
      const user2 = await User.create({
        name: 'User Two',
        email: 'user2@example.com',
        password: await mockUser.hashedPassword()
      });
      const token2 = generateToken(user2._id.toString());

      // User 1 adds a favorite
      await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ movieId: mockMovie.movieId })
        .expect(201);

      // User 2 adds a different favorite
      await request(app)
        .post('/favorites')
        .set('Authorization', `Bearer ${token2}`)
        .send({ movieId: mockMovie2.movieId })
        .expect(201);

      // Act - Get User 1's favorites
      const user1Response = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Get User 2's favorites
      const user2Response = await request(app)
        .get('/favorites')
        .set('Authorization', `Bearer ${token2}`)
        .expect(200);

      // Assert - Each user should only see their own favorites
      expect(user1Response.body.favoriteMovies).toHaveLength(1);
      expect(user1Response.body.favoriteMovies[0].movieId).toBe(mockMovie.movieId);

      expect(user2Response.body.favoriteMovies).toHaveLength(1);
      expect(user2Response.body.favoriteMovies[0].movieId).toBe(mockMovie2.movieId);
    });

    it('should require authentication for all favorite endpoints', async () => {
      // All endpoints should return 401 without auth
      await request(app).post('/favorites').send({ movieId: '123' }).expect(401);
      await request(app).get('/favorites').expect(401);
      await request(app).get('/favorites/check/123').expect(401);
      await request(app).delete('/favorites/123').expect(401);
    });
  });
});
