const bcrypt = require('bcryptjs');

/**
 * Generate mock user data for testing
 */
const mockUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'Password123',
  hashedPassword: async () => await bcrypt.hash('Password123', 12)
};

const mockUser2 = {
  name: 'Another User',
  email: 'another@example.com',
  password: 'AnotherPass123',
  hashedPassword: async () => await bcrypt.hash('AnotherPass123', 12)
};

/**
 * Generate mock movie data
 */
const mockMovie = {
  movieId: '12345',
  title: 'Test Movie',
  overview: 'A test movie for testing purposes'
};

const mockMovie2 = {
  movieId: '67890',
  title: 'Another Test Movie',
  overview: 'Another test movie'
};

/**
 * Generate invalid user data for validation testing
 */
const invalidUsers = {
  noEmail: {
    name: 'Test User',
    password: 'Password123'
  },
  invalidEmail: {
    name: 'Test User',
    email: 'invalid-email',
    password: 'Password123'
  },
  shortPassword: {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Pass1'
  },
  weakPassword: {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123' // Missing uppercase
  },
  shortName: {
    name: 'T',
    email: 'test@example.com',
    password: 'Password123'
  },
  longName: {
    name: 'T'.repeat(51),
    email: 'test@example.com',
    password: 'Password123'
  }
};

/**
 * Generate a valid JWT token for testing
 */
const jwt = require('jsonwebtoken');

const generateToken = (userId, expiresIn = '15m') => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn });
};

const generateRefreshToken = (userId, expiresIn = '7d') => {
  return jwt.sign(
    {
      id: userId,
      jti: require('crypto').randomBytes(16).toString('hex') // Unique token ID
    },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn }
  );
};

const generateExpiredToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '0s' });
};

const generateInvalidToken = () => {
  return jwt.sign({ id: 'test-user-id' }, 'wrong-secret', { expiresIn: '15m' });
};

/**
 * Create a mock file object for photo upload testing
 */
const createMockImageFile = (mimetype = 'image/jpeg', size = 1024 * 1024) => {
  return {
    fieldname: 'photo',
    originalname: 'test-photo.jpg',
    encoding: '7bit',
    mimetype: mimetype,
    buffer: Buffer.from('fake-image-data'),
    size: size
  };
};

module.exports = {
  mockUser,
  mockUser2,
  mockMovie,
  mockMovie2,
  invalidUsers,
  generateToken,
  generateRefreshToken,
  generateExpiredToken,
  generateInvalidToken,
  createMockImageFile
};
