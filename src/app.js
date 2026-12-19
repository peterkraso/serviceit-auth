const express = require('express');
const { createAuthController } = require('./auth/authController');
const { createRequireAuth } = require('./auth/authMiddleware');
const { TokenBlacklist } = require('./auth/tokenBlacklist');
const { errorHandler } = require('./errorHandler');

function createApp({ userRepository }) {
  const app = express();
  app.use(express.json());

  const tokenBlacklist = new TokenBlacklist();
  const requireAuth = createRequireAuth(tokenBlacklist);
  const auth = createAuthController(userRepository, tokenBlacklist);

  app.post('/api/auth/register', auth.register);
  app.post('/api/auth/login', auth.login);
  app.post('/api/auth/logout', requireAuth, auth.logout);
  app.get('/api/auth/me', requireAuth, (req, res) => res.json({ id: req.user.sub, role: req.user.role }));

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
