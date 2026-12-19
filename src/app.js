const express = require('express');
const { createAuthController } = require('./auth/authController');

function createApp({ userRepository }) {
  const app = express();
  app.use(express.json());

  const auth = createAuthController(userRepository);
  app.post('/api/auth/register', auth.register);

  return app;
}

module.exports = { createApp };
