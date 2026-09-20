const User = require('../../../models/User');
const FavoriteMovie = require('../../../models/FavoriteMovie');
const favoriteMovieController = require('../../../controllers/favoriteMovieController');
const { connect, closeDatabase, clearDatabase } = require('../../helpers/testDb');
const { mockUser, mockMovie, mockMovie2 } = require('../../helpers/mockData');

describe('favoriteMovieController', () => {
  let req, res, testUser;

  // Helper function to run validators and handler
  const runValidatorsAndHandler = async (middlewareArray, req, res) => {
    // Run all validators first
    for (let i = 0; i < middlewareArray.length - 1; i++) {
      await middlewareArray[i].run(req);
    }
    // Then run the actual handler
    await middlewareArray[middlewareArray.length - 1](req, res);
  };

  // Connect to the test database before all tests
  beforeAll(async () => {
    await connect();
  });

  // Create test user before each test
  beforeEach(async () => {
    await clearDatabase();
    testUser = await User.create({
      name: mockUser.name,
      email: mockUser.email,
      password: await mockUser.hashedPassword()
    });

    // Mock request and response
    req = {
      body: {},
      params: {},
      userId: testUser._id.toString()
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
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

  describe('addFavoriteMovie', () => {
    it('should add movie to favorites successfully', async () => {
      // Arrange
      req.body = { movieId: mockMovie.movieId };

      // Act
      await runValidatorsAndHandler(favoriteMovieController.addFavoriteMovie, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Фільм додано до улюблених',
          movie: expect.objectContaining({
            movieId: mockMovie.movieId,
            addedAt: expect.any(Date)
          })
        })
      );

      // Verify movie was added to database
      const favorite = await FavoriteMovie.findOne({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      expect(favorite).toBeDefined();
    });

    it('should handle duplicate favorite movie (upsert)', async () => {
      // Arrange - Add movie first time
      req.body = { movieId: mockMovie.movieId };
      await runValidatorsAndHandler(favoriteMovieController.addFavoriteMovie, req, res);

      // Reset mocks
      res.status.mockClear();
      res.json.mockClear();

      // Act - Try to add same movie again
      await runValidatorsAndHandler(favoriteMovieController.addFavoriteMovie, req, res);

      // Assert - Should succeed with upsert (update existing)
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Фільм додано до улюблених'
        })
      );

      // Verify only one favorite exists
      const favorites = await FavoriteMovie.find({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      expect(favorites).toHaveLength(1);
    });

    it('should return 400 with validation errors when movieId is missing', async () => {
      // Arrange
      req.body = {}; // No movieId

      // Manually run validators
      const validationPromises = favoriteMovieController.addFavoriteMovie
        .slice(0, -1)
        .map(validator => validator.run(req));
      await Promise.all(validationPromises);

      // Act
      await runValidatorsAndHandler(favoriteMovieController.addFavoriteMovie, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилки валідації',
          errors: expect.any(Array)
        })
      );
    });

    it('should return 400 with validation errors when movieId is not a string', async () => {
      // Arrange
      req.body = { movieId: 12345 }; // Number instead of string

      // Manually run validators
      const validationPromises = favoriteMovieController.addFavoriteMovie
        .slice(0, -1)
        .map(validator => validator.run(req));
      await Promise.all(validationPromises);

      // Act
      await runValidatorsAndHandler(favoriteMovieController.addFavoriteMovie, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилки валідації'
        })
      );
    });

    it('should return 404 if user not found', async () => {
      // Arrange
      req.userId = '507f1f77bcf86cd799439011'; // Non-existent user
      req.body = { movieId: mockMovie.movieId };

      // Act
      await runValidatorsAndHandler(favoriteMovieController.addFavoriteMovie, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Користувача не знайдено'
      });
    });

    it('should trim whitespace from movieId', async () => {
      // Arrange
      req.body = { movieId: '  12345  ' };

      // Manually run validators
      const validationPromises = favoriteMovieController.addFavoriteMovie
        .slice(0, -1)
        .map(validator => validator.run(req));
      await Promise.all(validationPromises);

      // Act
      await runValidatorsAndHandler(favoriteMovieController.addFavoriteMovie, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(201);

      // Verify trimmed movieId was saved
      const favorite = await FavoriteMovie.findOne({
        userId: testUser._id,
        movieId: '12345'
      });
      expect(favorite).toBeDefined();
    });

    it('should allow different users to favorite the same movie', async () => {
      // Arrange - Create second user
      const user2 = await User.create({
        name: 'User Two',
        email: 'user2@example.com',
        password: await mockUser.hashedPassword()
      });

      // Add movie to first user's favorites
      req.body = { movieId: mockMovie.movieId };
      await runValidatorsAndHandler(favoriteMovieController.addFavoriteMovie, req, res);

      // Act - Add same movie to second user's favorites
      req.userId = user2._id.toString();
      res.status.mockClear();
      res.json.mockClear();
      await runValidatorsAndHandler(favoriteMovieController.addFavoriteMovie, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(201);

      // Verify both favorites exist
      const favorites = await FavoriteMovie.find({ movieId: mockMovie.movieId });
      expect(favorites).toHaveLength(2);
    });
  });

  describe('removeFavoriteMovie', () => {
    beforeEach(async () => {
      // Add a favorite movie before each test
      await FavoriteMovie.create({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
    });

    it('should remove favorite movie successfully', async () => {
      // Arrange
      req.params = { movieId: mockMovie.movieId };

      // Act
      await favoriteMovieController.removeFavoriteMovie(req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        message: 'Фільм видалено з улюблених'
      });

      // Verify movie was removed from database
      const favorite = await FavoriteMovie.findOne({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      expect(favorite).toBeNull();
    });

    it('should return 404 if movie not in favorites', async () => {
      // Arrange
      req.params = { movieId: 'non-existent-movie' };

      // Act
      await favoriteMovieController.removeFavoriteMovie(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Фільм не знайдено в улюблених'
      });
    });

    it('should only remove favorite for the authenticated user', async () => {
      // Arrange - Create second user with same favorite movie
      const user2 = await User.create({
        name: 'User Two',
        email: 'user2@example.com',
        password: await mockUser.hashedPassword()
      });
      await FavoriteMovie.create({
        userId: user2._id,
        movieId: mockMovie.movieId
      });

      req.params = { movieId: mockMovie.movieId };

      // Act - Remove favorite for first user
      await favoriteMovieController.removeFavoriteMovie(req, res);

      // Assert - First user's favorite should be removed
      const user1Favorite = await FavoriteMovie.findOne({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      expect(user1Favorite).toBeNull();

      // Second user's favorite should still exist
      const user2Favorite = await FavoriteMovie.findOne({
        userId: user2._id,
        movieId: mockMovie.movieId
      });
      expect(user2Favorite).toBeDefined();
    });

    it('should handle removing already removed favorite', async () => {
      // Arrange
      req.params = { movieId: mockMovie.movieId };

      // Act - Remove first time
      await favoriteMovieController.removeFavoriteMovie(req, res);

      // Reset mocks
      res.status.mockClear();
      res.json.mockClear();

      // Act - Try to remove again
      await favoriteMovieController.removeFavoriteMovie(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Фільм не знайдено в улюблених'
      });
    });
  });

  describe('getFavoriteMovies', () => {
    beforeEach(async () => {
      // Add multiple favorite movies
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
      await favoriteMovieController.getFavoriteMovies(req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        favoriteMovies: expect.arrayContaining([
          expect.objectContaining({
            movieId: mockMovie.movieId
          }),
          expect.objectContaining({
            movieId: mockMovie2.movieId
          })
        ])
      });

      const response = res.json.mock.calls[0][0];
      expect(response.favoriteMovies).toHaveLength(2);
    });

    it('should return favorites sorted by addedAt descending (newest first)', async () => {
      // Act
      await favoriteMovieController.getFavoriteMovies(req, res);

      // Assert
      const response = res.json.mock.calls[0][0];
      expect(response.favoriteMovies[0].movieId).toBe(mockMovie2.movieId); // Added later
      expect(response.favoriteMovies[1].movieId).toBe(mockMovie.movieId); // Added earlier
    });

    it('should return empty array if user has no favorites', async () => {
      // Arrange - Clear all favorites
      await FavoriteMovie.deleteMany({ userId: testUser._id });

      // Act
      await favoriteMovieController.getFavoriteMovies(req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        favoriteMovies: []
      });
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

      // Act - Get favorites for first user
      await favoriteMovieController.getFavoriteMovies(req, res);

      // Assert - Should only return first user's favorites
      const response = res.json.mock.calls[0][0];
      expect(response.favoriteMovies).toHaveLength(2);
      expect(response.favoriteMovies.every(f => f.movieId !== '99999')).toBe(true);
    });

    it('should include addedAt field in response', async () => {
      // Act
      await favoriteMovieController.getFavoriteMovies(req, res);

      // Assert
      const response = res.json.mock.calls[0][0];
      expect(response.favoriteMovies[0]).toHaveProperty('addedAt');
      expect(response.favoriteMovies[0].addedAt).toBeInstanceOf(Date);
    });

    it('should not include userId in response (only movieId and addedAt)', async () => {
      // Act
      await favoriteMovieController.getFavoriteMovies(req, res);

      // Assert
      const response = res.json.mock.calls[0][0];
      const favorite = response.favoriteMovies[0];
      expect(favorite).toHaveProperty('movieId');
      expect(favorite).toHaveProperty('addedAt');
      expect(favorite).not.toHaveProperty('userId');
      expect(favorite).not.toHaveProperty('_id');
      expect(favorite).not.toHaveProperty('__v');
    });
  });

  describe('checkFavoriteMovie', () => {
    beforeEach(async () => {
      // Add one favorite movie
      await FavoriteMovie.create({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
    });

    it('should return true if movie is favorited', async () => {
      // Arrange
      req.params = { movieId: mockMovie.movieId };

      // Act
      await favoriteMovieController.checkFavoriteMovie(req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        isFavorite: true
      });
    });

    it('should return false if movie is not favorited', async () => {
      // Arrange
      req.params = { movieId: 'non-existent-movie' };

      // Act
      await favoriteMovieController.checkFavoriteMovie(req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        isFavorite: false
      });
    });

    it('should check favorite status only for authenticated user', async () => {
      // Arrange - Create second user who has NOT favorited the movie
      const user2 = await User.create({
        name: 'User Two',
        email: 'user2@example.com',
        password: await mockUser.hashedPassword()
      });

      req.params = { movieId: mockMovie.movieId };
      req.userId = user2._id.toString();

      // Act
      await favoriteMovieController.checkFavoriteMovie(req, res);

      // Assert - Should return false for user2 even though user1 has favorited it
      expect(res.json).toHaveBeenCalledWith({
        isFavorite: false
      });
    });

    it('should handle checking multiple different movies', async () => {
      // Arrange
      req.params = { movieId: mockMovie.movieId };

      // Act - Check first movie (favorited)
      await favoriteMovieController.checkFavoriteMovie(req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        isFavorite: true
      });

      // Reset mocks
      res.json.mockClear();

      // Act - Check second movie (not favorited)
      req.params = { movieId: mockMovie2.movieId };
      await favoriteMovieController.checkFavoriteMovie(req, res);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        isFavorite: false
      });
    });
  });

  describe('Error Handling', () => {
    it('should return 500 on database error in addFavoriteMovie', async () => {
      // Arrange
      req.body = { movieId: mockMovie.movieId };

      // Mock database error by using invalid userId
      req.userId = 'invalid-user-id';

      // Act
      await runValidatorsAndHandler(favoriteMovieController.addFavoriteMovie, req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилка при додаванні фільму'
        })
      );
    });

    it('should return 500 on database error in getFavoriteMovies', async () => {
      // Arrange - Use invalid userId to trigger error
      req.userId = 'invalid-user-id';

      // Act
      await favoriteMovieController.getFavoriteMovies(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилка при отриманні улюблених фільмів'
        })
      );
    });

    it('should return 500 on database error in removeFavoriteMovie', async () => {
      // Arrange
      req.params = { movieId: mockMovie.movieId };
      req.userId = 'invalid-user-id';

      // Act
      await favoriteMovieController.removeFavoriteMovie(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилка при видаленні фільму'
        })
      );
    });

    it('should return 500 on database error in checkFavoriteMovie', async () => {
      // Arrange
      req.params = { movieId: mockMovie.movieId };
      req.userId = 'invalid-user-id';

      // Act
      await favoriteMovieController.checkFavoriteMovie(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Помилка при перевірці статусу фільму'
        })
      );
    });
  });
});
