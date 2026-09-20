# Filmio Backend Test Suite

Comprehensive test suite for the Filmio Express.js + MongoDB backend application.

## Test Structure

```
tests/
├── setup.js                          # Global test configuration
├── helpers/
│   ├── testDb.js                     # MongoDB Memory Server utilities
│   ├── mockData.js                   # Test data generators
│   └── testApp.js                    # Express app factory for integration tests
├── unit/
│   ├── controllers/
│   │   ├── authController.test.js    # Auth business logic tests
│   │   └── favoriteMovieController.test.js  # Favorites logic tests
│   ├── models/
│   │   ├── User.test.js              # User schema validation
│   │   └── FavoriteMovie.test.js     # FavoriteMovie schema validation
│   └── middlewares/
│       └── authMiddleware.test.js    # JWT authentication tests
└── integration/
    └── routes/
        ├── authRoutes.test.js        # Auth API endpoint tests
        └── favoriteMoviesRoutes.test.js  # Favorites API endpoint tests
```

## Running Tests

### All Tests
```bash
npm test
```

### Unit Tests Only
```bash
npm run test:unit
```

### Integration Tests Only
```bash
npm run test:integration
```

### With Coverage Report
```bash
npm run test:coverage
```

### Watch Mode (for development)
```bash
npm run test:watch
```

## Test Categories

### 1. Middleware Tests (`tests/unit/middlewares/`)

#### `authMiddleware.test.js`
Tests JWT token validation and authentication:
- **Valid Authorization**: Token parsing and user ID extraction
- **Missing Authorization**: Returns 401 when header is missing
- **Invalid Format**: Validates "Bearer <token>" format
- **Invalid Token**: Handles malformed, expired, and incorrect secret tokens
- **Edge Cases**: Whitespace handling, case sensitivity

**Coverage**: 30 test cases

---

### 2. Model Tests (`tests/unit/models/`)

#### `User.test.js`
Tests User schema validation and database operations:
- **Schema Validation**: Required fields, email format, password length, name constraints
- **Email Validation**: Format checking, uniqueness, case-insensitivity
- **Password Validation**: Minimum length (8 chars), no hashing at model level
- **Photo Validation**: Allowed MIME types (JPEG, PNG, JPG, WEBP)
- **Timestamps**: Auto-generated createdAt/updatedAt
- **Indexes**: Email index for performance

**Coverage**: 28 test cases

#### `FavoriteMovie.test.js`
Tests FavoriteMovie schema and relationships:
- **Schema Validation**: Required fields (userId, movieId)
- **Unique Constraint**: User + movieId combination uniqueness
- **User Isolation**: Same movie can be favorited by different users
- **Indexes**: Fast lookup by userId, sorted retrieval by addedAt
- **References**: User population and deletion handling
- **Query Operations**: Finding, sorting, filtering

**Coverage**: 20 test cases

---

### 3. Controller Tests (`tests/unit/controllers/`)

#### `authController.test.js`
Tests authentication business logic:

**register**:
- Valid user registration with password hashing (bcrypt, 12 rounds)
- Duplicate email detection (400)
- Validation errors: invalid email, weak password, short name
- Email normalization (lowercase, trimmed)

**login**:
- Correct credentials → JWT tokens (access: 15m, refresh: 7d)
- Non-existent user (404)
- Incorrect password (400)
- Refresh token storage in database

**getProfile**:
- Profile retrieval with favorite movies
- Password exclusion from response
- Photo metadata (hasPhoto, photoUrl)
- Non-existent user handling (404)

**uploadPhoto**:
- Valid file upload (JPEG, PNG, WEBP)
- File size validation (5MB max)
- MIME type validation
- Photo replacement
- Missing file error (400)

**getPhoto**:
- Photo retrieval with correct Content-Type
- Missing photo handling (404)

**refreshToken**:
- Access token renewal with valid refresh token
- Token rotation (old token deleted, new token saved)
- Invalid/expired refresh token (401/403)
- Non-existent user (403)

**logout**:
- Refresh token invalidation
- Missing token error (400)
- Non-existent token (404)

**Coverage**: 34 test cases

#### `favoriteMovieController.test.js`
Tests favorite movies business logic:

**addFavoriteMovie**:
- Add movie to favorites (201)
- Duplicate handling (upsert)
- Validation: missing movieId, wrong type
- User isolation: different users can favorite same movie
- movieId trimming

**removeFavoriteMovie**:
- Remove favorite (200)
- Non-existent movie (404)
- User isolation: only removes for authenticated user
- Re-removal handling (404)

**getFavoriteMovies**:
- List all favorites sorted by addedAt DESC
- Empty favorites array
- User isolation
- Response fields: movieId, addedAt (no userId, _id, __v)

**checkFavoriteMovie**:
- Returns `{ isFavorite: true/false }`
- User-specific checking

**Error Handling**:
- Database errors return 500 with error message

**Coverage**: 38 test cases

---

### 4. Integration Tests (`tests/integration/routes/`)

#### `authRoutes.test.js`
End-to-end API tests for authentication routes:

**POST /authorization/registration**:
- Successful registration (201)
- Duplicate email (400)
- Invalid email/password/name (400)
- Missing required fields (400)

**POST /authorization/login**:
- Successful login with JWT tokens
- Non-existent user (404)
- Incorrect password (400)
- Invalid email format (400)

**GET /authorization/profile**:
- Profile retrieval with valid token
- Favorite movies included
- Missing/invalid token (401/403)

**POST /authorization/upload-photo**:
- File upload with valid image
- Missing file (400)
- Unauthenticated (401)

**GET /authorization/photo**:
- Photo download with Content-Type
- Missing photo (404)
- Unauthenticated (401)

**POST /authorization/refresh-token**:
- New tokens generation
- Token rotation
- Invalid refresh token (401/403)

**POST /authorization/logout**:
- Refresh token deletion
- Missing token (400)
- Non-existent token (404)

**Complete Flow**:
- Register → Login → Profile → Logout

**Coverage**: 27 test cases

#### `favoriteMoviesRoutes.test.js`
End-to-end API tests for favorite movies routes:

**POST /favorites**:
- Add movie (201)
- Duplicate handling (upsert)
- Validation errors (400)
- Unauthenticated (401)
- User isolation

**DELETE /favorites/:movieId**:
- Remove movie (200)
- Non-existent movie (404)
- Unauthenticated (401)
- User isolation

**GET /favorites**:
- List favorites sorted DESC
- Empty array when no favorites
- Unauthenticated (401)
- User isolation

**GET /favorites/check/:movieId**:
- Check favorite status
- Unauthenticated (401)
- User-specific checking

**Complete Flows**:
- Add → Check → List → Remove → Check
- Multiple favorites management

**Authorization Tests**:
- All endpoints require authentication
- Users cannot access each other's favorites

**Coverage**: 23 test cases

---

## Test Infrastructure

### MongoDB Memory Server
- In-memory MongoDB instance for isolated testing
- Automatic cleanup between tests
- Fast test execution (no external DB required)

### Mock Data Generators (`helpers/mockData.js`)
- `mockUser`: Test user data with valid password
- `generateToken()`: Valid JWT access tokens
- `generateRefreshToken()`: Valid JWT refresh tokens
- `generateExpiredToken()`: Expired tokens for testing
- `generateInvalidToken()`: Tokens signed with wrong secret
- `createMockImageFile()`: Mock file uploads

### Test Database Utilities (`helpers/testDb.js`)
- `connect()`: Connect to MongoDB Memory Server
- `closeDatabase()`: Drop DB and disconnect
- `clearDatabase()`: Clear all collections (for afterEach)
- `disconnect()`: Close connection without stopping server

### Test App Factory (`helpers/testApp.js`)
- Creates Express app instance for integration tests
- Mirrors production app setup
- No database connection (tests handle that)

---

## Test Coverage Goals

| Category | Target Coverage |
|----------|----------------|
| Branches | 70%+ |
| Functions | 70%+ |
| Lines | 70%+ |
| Statements | 70%+ |

Run `npm run test:coverage` to view detailed coverage report.

---

## Test Patterns

### AAA Pattern (Arrange-Act-Assert)
All tests follow this pattern for clarity:

```javascript
it('should do something', async () => {
  // Arrange - Set up test data
  const user = await User.create({ ... });

  // Act - Execute the function being tested
  const result = await someFunction(user);

  // Assert - Verify the outcome
  expect(result).toBe(expected);
});
```

### Test Isolation
- Each test is completely independent
- `beforeEach` resets database and mocks
- `afterEach` cleans up test data
- No shared state between tests

### Async Handling
Always use `async/await`:

```javascript
it('should handle async operations', async () => {
  await expect(someAsyncFunction()).rejects.toThrow();
});
```

---

## Environment Variables for Tests

Set automatically in `tests/setup.js`:
- `NODE_ENV=test`
- `JWT_SECRET=test-jwt-secret-key-for-testing`
- `JWT_REFRESH_SECRET=test-jwt-refresh-secret-key-for-testing`
- `PORT=5002`
- `ALLOWED_ORIGINS=http://localhost:8080`

No `.env` file needed for tests.

---

## Debugging Failed Tests

### Run a single test file
```bash
npm test -- tests/unit/controllers/authController.test.js
```

### Run tests matching a pattern
```bash
npm test -- --testNamePattern="should login"
```

### Enable verbose output
Already enabled in `jest.config.js` with `verbose: true`

### Show console logs
Remove console mocking in `tests/setup.js` (currently commented out)

---

## Common Issues & Solutions

### Issue: "MongooseError: Operation `users.insertOne()` buffering timed out"
**Solution**: Ensure MongoDB Memory Server is started in `beforeAll`

### Issue: "Jest did not exit one second after the test run"
**Solution**: Use `--detectOpenHandles --forceExit` flags (already in package.json)

### Issue: Tests fail with "Cannot read property 'run' of undefined"
**Solution**: Express validators need to be run before handler. Use `runValidatorsAndHandler()` helper.

### Issue: Buffer comparison fails
**Solution**: Use `Buffer.isBuffer()` and compare with `.toString()`

---

## CI/CD Integration

Tests are designed to run in CI environments:
- No external dependencies (MongoDB in-memory)
- Fast execution (< 60 seconds)
- Exit cleanly with `--forceExit`
- Returns non-zero exit code on failure

Example GitHub Actions:
```yaml
- name: Run tests
  run: npm test
- name: Upload coverage
  run: npm run test:coverage
```

---

## Future Test Additions

Recommended areas for expansion:
1. **E2E tests with Cypress/Playwright** for full user flows
2. **Performance tests** for database queries
3. **Security tests** for SQL injection, XSS
4. **Load tests** for concurrent requests
5. **Snapshot tests** for API responses

---

## Contributing

When adding new features:
1. Write tests FIRST (TDD approach)
2. Ensure all existing tests pass
3. Maintain > 70% coverage
4. Follow AAA pattern
5. Update this README with new test categories

---

## Questions?

Refer to existing tests for examples, or check:
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Supertest Documentation](https://github.com/ladjs/supertest)
- [MongoDB Memory Server](https://github.com/nodkz/mongodb-memory-server)
