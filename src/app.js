const express = require('express');
const { createAuthService } = require('./auth/authService');
const { createAuthController } = require('./auth/authController');
const { createRequireAuth } = require('./auth/authMiddleware');
const { TokenBlacklist } = require('./auth/tokenBlacklist');
const { errorHandler } = require('./errorHandler');

function createApp({ userRepository, config }) {
  const app = express();
  app.use(express.json());

  const tokenBlacklist = new TokenBlacklist();
  const authService = createAuthService(userRepository, config);
  const requireAuth = createRequireAuth(authService, tokenBlacklist);
  const auth = createAuthController(authService, tokenBlacklist);

  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.post('/api/auth/register', auth.register);
  app.post('/api/auth/login', auth.login);
  app.post('/api/auth/logout', requireAuth, auth.logout);
  app.get('/api/auth/me', requireAuth, auth.me);

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
