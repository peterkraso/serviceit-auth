const authService = require('./authService');
const { validateRegistration, validateLogin } = require('./validators');

function toPublicUser(user) {
  return { id: user.id, email: user.email, role: user.role };
}

function createAuthController(userRepository, tokenBlacklist) {
  async function register(req, res) {
    const data = validateRegistration(req.body);
    const user = await authService.register(userRepository, data);
    res.status(201).json(toPublicUser(user));
  }

  async function login(req, res) {
    const credentials = validateLogin(req.body);
    const { token, user } = await authService.login(userRepository, credentials);
    res.status(200).json({ token, user: toPublicUser(user) });
  }

  function logout(req, res) {
    tokenBlacklist.add(req.token, req.user.exp * 1000);
    res.status(204).send();
  }

  return { register, login, logout };
}

module.exports = { createAuthController };
