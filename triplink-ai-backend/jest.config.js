// jest.config.js
// Configuration for Jest testing framework

module.exports = {
  // Use Node.js environment (for Mongoose/Express logic)
  testEnvironment: 'node',
  
  // Look for files ending in .test.js
  testMatch: ['**/tests/**/*.test.js'],
  
  // Display verbose output
  verbose: true,
  
  // Automatically clear mocks between tests
  clearMocks: true,
};
