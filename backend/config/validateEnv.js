/**
 * Environment Variable Validation
 * Validates required environment variables and their formats
 */

function validateEnv() {
  const requiredVars = ['MONGO_URI', 'JWT_SECRET', 'TMDB_API_KEY'];
  const missingVars = [];

  // Check for missing required variables
  requiredVars.forEach(varName => {
    if (!process.env[varName]) {
      missingVars.push(varName);
    }
  });

  if (missingVars.length > 0) {
    console.error('❌ CRITICAL: Missing required environment variables:');
    missingVars.forEach(varName => {
      console.error(`   - ${varName}`);
    });
    console.error('\nPlease check your .env file and ensure all required variables are set.');
    console.error('See .env.example for reference.\n');
    process.exit(1);
  }

  // Validate JWT_SECRET length (minimum 32 characters)
  if (process.env.JWT_SECRET.length < 32) {
    console.error('❌ CRITICAL: JWT_SECRET must be at least 32 characters long for security.');
    console.error(`   Current length: ${process.env.JWT_SECRET.length} characters`);
    console.error('\nPlease generate a strong secret key of at least 32 characters.\n');
    process.exit(1);
  }

  console.log('✅ Environment variables validated successfully');
}

module.exports = validateEnv;
