const mongoose = require('mongoose');
const FavoriteMovie = require('../../../models/FavoriteMovie');
const User = require('../../../models/User');
const { connect, closeDatabase, clearDatabase } = require('../../helpers/testDb');
const { mockUser, mockMovie, mockMovie2 } = require('../../helpers/mockData');

describe('FavoriteMovie Model', () => {
  let testUser;

  // Connect to the test database before all tests
  beforeAll(async () => {
    await connect();
  });

  // Create a test user before each test
  beforeEach(async () => {
    await clearDatabase();
    testUser = await User.create({
      name: mockUser.name,
      email: mockUser.email,
      password: await mockUser.hashedPassword()
    });
  });

  // Clear database after each test
  afterEach(async () => {
    await clearDatabase();
  });

  // Close database connection after all tests
  afterAll(async () => {
    await closeDatabase();
  });

  describe('Schema Validation - Success Cases', () => {
    it('should create a valid favorite movie with all required fields', async () => {
      // Arrange
      const favoriteData = {
        userId: testUser._id,
        movieId: mockMovie.movieId
      };

      // Act
      const favorite = new FavoriteMovie(favoriteData);
      const savedFavorite = await favorite.save();

      // Assert
      expect(savedFavorite._id).toBeDefined();
      expect(savedFavorite.userId.toString()).toBe(testUser._id.toString());
      expect(savedFavorite.movieId).toBe(mockMovie.movieId);
      expect(savedFavorite.addedAt).toBeInstanceOf(Date);
      expect(savedFavorite.createdAt).toBeDefined();
      expect(savedFavorite.updatedAt).toBeDefined();
    });

    it('should automatically set addedAt to current date if not provided', async () => {
      // Arrange
      const favoriteData = {
        userId: testUser._id,
        movieId: mockMovie.movieId
        // addedAt not provided
      };
      const beforeCreate = Date.now();

      // Act
      const favorite = new FavoriteMovie(favoriteData);
      const savedFavorite = await favorite.save();
      const afterCreate = Date.now();

      // Assert
      expect(savedFavorite.addedAt).toBeInstanceOf(Date);
      expect(savedFavorite.addedAt.getTime()).toBeGreaterThanOrEqual(beforeCreate);
      expect(savedFavorite.addedAt.getTime()).toBeLessThanOrEqual(afterCreate);
    });

    it('should allow custom addedAt date', async () => {
      // Arrange
      const customDate = new Date('2024-01-01T00:00:00.000Z');
      const favoriteData = {
        userId: testUser._id,
        movieId: mockMovie.movieId,
        addedAt: customDate
      };

      // Act
      const favorite = new FavoriteMovie(favoriteData);
      const savedFavorite = await favorite.save();

      // Assert
      expect(savedFavorite.addedAt.getTime()).toBe(customDate.getTime());
    });

    it('should store movieId as a string', async () => {
      // Arrange
      const favoriteData = {
        userId: testUser._id,
        movieId: '123456789'
      };

      // Act
      const favorite = new FavoriteMovie(favoriteData);
      const savedFavorite = await favorite.save();

      // Assert
      expect(typeof savedFavorite.movieId).toBe('string');
      expect(savedFavorite.movieId).toBe('123456789');
    });
  });

  describe('Schema Validation - Required Fields', () => {
    it('should reject favorite without userId', async () => {
      // Arrange
      const favoriteData = {
        movieId: mockMovie.movieId
        // userId is missing
      };

      // Act & Assert
      const favorite = new FavoriteMovie(favoriteData);
      await expect(favorite.save()).rejects.toThrow();
    });

    it('should reject favorite without movieId', async () => {
      // Arrange
      const favoriteData = {
        userId: testUser._id
        // movieId is missing
      };

      // Act & Assert
      const favorite = new FavoriteMovie(favoriteData);
      await expect(favorite.save()).rejects.toThrow();
    });

    it('should reject favorite with invalid userId format', async () => {
      // Arrange
      const favoriteData = {
        userId: 'invalid-user-id', // Not a valid ObjectId
        movieId: mockMovie.movieId
      };

      // Act & Assert
      const favorite = new FavoriteMovie(favoriteData);
      await expect(favorite.save()).rejects.toThrow();
    });
  });

  describe('Unique Constraint - userId + movieId', () => {
    it('should enforce unique constraint on userId and movieId combination', async () => {
      // Arrange
      const favoriteData = {
        userId: testUser._id,
        movieId: mockMovie.movieId
      };

      // Act - Create first favorite
      const favorite1 = new FavoriteMovie(favoriteData);
      await favorite1.save();

      // Try to create duplicate
      const favorite2 = new FavoriteMovie(favoriteData);

      // Assert
      await expect(favorite2.save()).rejects.toThrow();
    });

    it('should allow same movieId for different users', async () => {
      // Arrange - Create second user
      const user2 = await User.create({
        name: 'User Two',
        email: 'user2@example.com',
        password: await mockUser.hashedPassword()
      });

      // Act - Create favorites for different users with same movieId
      const favorite1 = new FavoriteMovie({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      await favorite1.save();

      const favorite2 = new FavoriteMovie({
        userId: user2._id,
        movieId: mockMovie.movieId // Same movie
      });
      const savedFavorite2 = await favorite2.save();

      // Assert
      expect(savedFavorite2._id).toBeDefined();
      expect(savedFavorite2.movieId).toBe(mockMovie.movieId);
      expect(savedFavorite2.userId.toString()).toBe(user2._id.toString());
    });

    it('should allow same user to favorite different movies', async () => {
      // Arrange & Act
      const favorite1 = new FavoriteMovie({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      await favorite1.save();

      const favorite2 = new FavoriteMovie({
        userId: testUser._id,
        movieId: mockMovie2.movieId // Different movie
      });
      const savedFavorite2 = await favorite2.save();

      // Assert
      expect(savedFavorite2._id).toBeDefined();
      expect(savedFavorite2.movieId).toBe(mockMovie2.movieId);
      expect(savedFavorite2.userId.toString()).toBe(testUser._id.toString());
    });
  });

  describe('Indexes', () => {
    it('should have userId index for fast lookup', async () => {
      // Act
      const indexes = await FavoriteMovie.collection.getIndexes();

      // Assert
      expect(indexes).toHaveProperty('userId_1');
    });

    it('should have compound unique index on userId and movieId', async () => {
      // Act
      const indexes = await FavoriteMovie.collection.getIndexes();

      // Assert
      const compoundIndex = Object.keys(indexes).find(key =>
        key.includes('userId') && key.includes('movieId')
      );
      expect(compoundIndex).toBeDefined();
    });

    it('should have index for sorted retrieval by addedAt', async () => {
      // Act
      const indexes = await FavoriteMovie.collection.getIndexes();

      // Assert
      const sortIndex = Object.keys(indexes).find(key =>
        key.includes('userId') && key.includes('addedAt')
      );
      expect(sortIndex).toBeDefined();
    });
  });

  describe('User Reference', () => {
    it('should populate user details when using populate()', async () => {
      // Arrange
      const favorite = new FavoriteMovie({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      await favorite.save();

      // Act
      const populatedFavorite = await FavoriteMovie
        .findById(favorite._id)
        .populate('userId');

      // Assert
      expect(populatedFavorite.userId).toBeDefined();
      expect(populatedFavorite.userId.name).toBe(testUser.name);
      expect(populatedFavorite.userId.email).toBe(testUser.email);
    });

    it('should handle deletion of referenced user gracefully', async () => {
      // Arrange
      const favorite = new FavoriteMovie({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      await favorite.save();

      // Act - Delete the user
      await User.findByIdAndDelete(testUser._id);

      // Try to populate
      const favoriteWithDeletedUser = await FavoriteMovie
        .findById(favorite._id)
        .populate('userId');

      // Assert - userId will be null after user deletion
      expect(favoriteWithDeletedUser._id).toBeDefined();
      expect(favoriteWithDeletedUser.userId).toBeNull();
    });
  });

  describe('Query Operations', () => {
    beforeEach(async () => {
      // Create multiple favorites for testing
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

    it('should find all favorites for a specific user', async () => {
      // Act
      const favorites = await FavoriteMovie.find({ userId: testUser._id });

      // Assert
      expect(favorites).toHaveLength(2);
      expect(favorites[0].userId.toString()).toBe(testUser._id.toString());
      expect(favorites[1].userId.toString()).toBe(testUser._id.toString());
    });

    it('should sort favorites by addedAt in descending order', async () => {
      // Act
      const favorites = await FavoriteMovie
        .find({ userId: testUser._id })
        .sort({ addedAt: -1 });

      // Assert
      expect(favorites).toHaveLength(2);
      expect(favorites[0].movieId).toBe(mockMovie2.movieId); // Added later
      expect(favorites[1].movieId).toBe(mockMovie.movieId); // Added earlier
    });

    it('should check if specific movie is favorited by user', async () => {
      // Act
      const exists = await FavoriteMovie.findOne({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });

      // Assert
      expect(exists).toBeDefined();
      expect(exists.movieId).toBe(mockMovie.movieId);
    });

    it('should return null when checking non-existent favorite', async () => {
      // Act
      const exists = await FavoriteMovie.findOne({
        userId: testUser._id,
        movieId: 'non-existent-movie-id'
      });

      // Assert
      expect(exists).toBeNull();
    });
  });

  describe('Timestamps', () => {
    it('should automatically add createdAt and updatedAt timestamps', async () => {
      // Arrange
      const favoriteData = {
        userId: testUser._id,
        movieId: mockMovie.movieId
      };

      // Act
      const favorite = new FavoriteMovie(favoriteData);
      const savedFavorite = await favorite.save();

      // Assert
      expect(savedFavorite.createdAt).toBeInstanceOf(Date);
      expect(savedFavorite.updatedAt).toBeInstanceOf(Date);
    });

    it('should update updatedAt when favorite is modified', async () => {
      // Arrange
      const favorite = new FavoriteMovie({
        userId: testUser._id,
        movieId: mockMovie.movieId
      });
      const savedFavorite = await favorite.save();
      const originalUpdatedAt = savedFavorite.updatedAt;

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 100));

      // Act - Update the favorite
      savedFavorite.addedAt = new Date();
      const updatedFavorite = await savedFavorite.save();

      // Assert
      expect(updatedFavorite.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
      expect(updatedFavorite.createdAt.getTime()).toBe(savedFavorite.createdAt.getTime());
    });
  });
});
