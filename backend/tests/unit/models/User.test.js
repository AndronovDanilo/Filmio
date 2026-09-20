const mongoose = require('mongoose');
const User = require('../../../models/User');
const { connect, closeDatabase, clearDatabase } = require('../../helpers/testDb');
const { mockUser, invalidUsers } = require('../../helpers/mockData');

describe('User Model', () => {
  // Connect to the test database before all tests
  beforeAll(async () => {
    await connect();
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
    it('should create a valid user with all required fields', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser._id).toBeDefined();
      expect(savedUser.name).toBe(userData.name);
      expect(savedUser.email).toBe(userData.email.toLowerCase());
      expect(savedUser.password).toBe(userData.password);
      expect(savedUser.createdAt).toBeDefined();
      expect(savedUser.updatedAt).toBeDefined();
    });

    it('should create a user with photo data', async () => {
      // Arrange
      const userData = {
        name: 'User With Photo',
        email: 'photo@example.com',
        password: await mockUser.hashedPassword(),
        photo: {
          data: Buffer.from('fake-image-data'),
          contentType: 'image/jpeg'
        }
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.photo).toBeDefined();
      expect(savedUser.photo.data).toBeInstanceOf(Buffer);
      expect(savedUser.photo.contentType).toBe('image/jpeg');
    });

    it('should automatically convert email to lowercase', async () => {
      // Arrange
      const userData = {
        name: 'Test User',
        email: 'UPPERCASE@EXAMPLE.COM',
        password: await mockUser.hashedPassword()
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.email).toBe('uppercase@example.com');
    });

    it('should trim whitespace from name and email', async () => {
      // Arrange
      const userData = {
        name: '  Test User  ',
        email: '  test@example.com  ',
        password: await mockUser.hashedPassword()
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.name).toBe('Test User');
      expect(savedUser.email).toBe('test@example.com');
    });
  });

  describe('Schema Validation - Email Field', () => {
    it('should reject user without email', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        password: await mockUser.hashedPassword()
        // email is missing
      };

      // Act & Assert
      const user = new User(userData);
      await expect(user.save()).rejects.toThrow();
    });

    it('should reject user with invalid email format', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: 'invalid-email-format',
        password: await mockUser.hashedPassword()
      };

      // Act
      const user = new User(userData);

      // Assert
      await expect(user.save()).rejects.toThrow(/Невірний формат email/);
    });

    it('should reject email without domain', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: 'invalid@',
        password: await mockUser.hashedPassword()
      };

      // Act & Assert
      const user = new User(userData);
      await expect(user.save()).rejects.toThrow();
    });

    it('should reject email without @ symbol', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: 'invalidemail.com',
        password: await mockUser.hashedPassword()
      };

      // Act & Assert
      const user = new User(userData);
      await expect(user.save()).rejects.toThrow();
    });

    it('should enforce unique email constraint', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      };

      // Act - Create first user
      const user1 = new User(userData);
      await user1.save();

      // Try to create second user with same email
      const user2 = new User({
        name: 'Different Name',
        email: mockUser.email, // Same email
        password: await mockUser.hashedPassword()
      });

      // Assert
      await expect(user2.save()).rejects.toThrow();
    });

    it('should treat emails as case-insensitive for uniqueness', async () => {
      // Arrange
      const user1Data = {
        name: 'User One',
        email: 'test@example.com',
        password: await mockUser.hashedPassword()
      };

      // Act - Create first user
      const user1 = new User(user1Data);
      await user1.save();

      // Try to create second user with same email but different case
      const user2 = new User({
        name: 'User Two',
        email: 'TEST@EXAMPLE.COM', // Same email, different case
        password: await mockUser.hashedPassword()
      });

      // Assert - Should fail because email is converted to lowercase
      await expect(user2.save()).rejects.toThrow();
    });
  });

  describe('Schema Validation - Password Field', () => {
    it('should reject user without password', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email
        // password is missing
      };

      // Act & Assert
      const user = new User(userData);
      await expect(user.save()).rejects.toThrow();
    });

    it('should reject password shorter than 8 characters', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: 'Short1' // Only 6 characters
      };

      // Act & Assert
      const user = new User(userData);
      await expect(user.save()).rejects.toThrow(/Пароль має бути мінімум 8 символів/);
    });

    it('should accept password with exactly 8 characters', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: '12345678' // Exactly 8 characters
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.password).toBe('12345678');
    });

    it('should accept long passwords', async () => {
      // Arrange
      const longPassword = 'A'.repeat(100);
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: longPassword
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.password).toBe(longPassword);
    });
  });

  describe('Schema Validation - Name Field', () => {
    it('should reject user without name', async () => {
      // Arrange
      const userData = {
        email: mockUser.email,
        password: await mockUser.hashedPassword()
        // name is missing
      };

      // Act & Assert
      const user = new User(userData);
      await expect(user.save()).rejects.toThrow();
    });

    it('should reject name shorter than 2 characters', async () => {
      // Arrange
      const userData = {
        name: 'A', // Only 1 character
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      };

      // Act & Assert
      const user = new User(userData);
      await expect(user.save()).rejects.toThrow(/Ім'я має бути мінімум 2 символи/);
    });

    it('should accept name with exactly 2 characters', async () => {
      // Arrange
      const userData = {
        name: 'Al',
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.name).toBe('Al');
    });

    it('should reject name longer than 50 characters', async () => {
      // Arrange
      const userData = {
        name: 'A'.repeat(51), // 51 characters
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      };

      // Act & Assert
      const user = new User(userData);
      await expect(user.save()).rejects.toThrow(/Ім'я має бути максимум 50 символів/);
    });

    it('should accept name with exactly 50 characters', async () => {
      // Arrange
      const fiftyCharName = 'A'.repeat(50);
      const userData = {
        name: fiftyCharName,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.name).toBe(fiftyCharName);
    });
  });

  describe('Schema Validation - Photo Field', () => {
    it('should accept valid image JPEG type', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword(),
        photo: {
          data: Buffer.from('jpeg-data'),
          contentType: 'image/jpeg'
        }
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.photo.contentType).toBe('image/jpeg');
    });

    it('should accept valid image PNG type', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword(),
        photo: {
          data: Buffer.from('png-data'),
          contentType: 'image/png'
        }
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.photo.contentType).toBe('image/png');
    });

    it('should accept valid image WEBP type', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword(),
        photo: {
          data: Buffer.from('webp-data'),
          contentType: 'image/webp'
        }
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.photo.contentType).toBe('image/webp');
    });

    it('should reject invalid photo content type', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword(),
        photo: {
          data: Buffer.from('svg-data'),
          contentType: 'image/svg+xml' // Not in allowed enum
        }
      };

      // Act & Assert
      const user = new User(userData);
      await expect(user.save()).rejects.toThrow();
    });

    it('should allow user without photo', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
        // No photo field
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert - Mongoose creates empty object for nested schemas
      expect(savedUser.photo).toBeDefined();
      expect(savedUser.photo.data).toBeUndefined();
      expect(savedUser.photo.contentType).toBeUndefined();
    });
  });

  describe('Indexes', () => {
    it('should have email index for performance', async () => {
      // Act
      const indexes = await User.collection.getIndexes();

      // Assert
      expect(indexes).toHaveProperty('email_1');
    });
  });

  describe('Timestamps', () => {
    it('should automatically add createdAt and updatedAt timestamps', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      };

      // Act
      const user = new User(userData);
      const savedUser = await user.save();

      // Assert
      expect(savedUser.createdAt).toBeInstanceOf(Date);
      expect(savedUser.updatedAt).toBeInstanceOf(Date);
      expect(savedUser.createdAt.getTime()).toBeLessThanOrEqual(Date.now());
      expect(savedUser.updatedAt.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it('should update updatedAt when user is modified', async () => {
      // Arrange
      const userData = {
        name: mockUser.name,
        email: mockUser.email,
        password: await mockUser.hashedPassword()
      };
      const user = new User(userData);
      const savedUser = await user.save();
      const originalUpdatedAt = savedUser.updatedAt;

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 100));

      // Act - Update the user
      savedUser.name = 'Updated Name';
      const updatedUser = await savedUser.save();

      // Assert
      expect(updatedUser.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
      expect(updatedUser.createdAt.getTime()).toBe(savedUser.createdAt.getTime()); // createdAt should not change
    });
  });
});
