const { validateRegistration, validateLogin } = require('./validators');

function toPublicUser(user) {
  return { id: user.id, email: user.email, role: user.role };
}

function createAuthController(authService, tokenBlacklist) {
  async function register(req, res) {
    const user = await authService.register(validateRegistration(req.body));
    res.status(201).json(toPublicUser(user));
  }

  async function login(req, res) {
    const { token, user } = await authService.login(validateLogin(req.body));
    res.status(200).json({ token, user: toPublicUser(user) });
  }

  function logout(req, res) {
    tokenBlacklist.add(req.token, req.user.exp * 1000);
    res.status(204).send();
  }

  function me(req, res) {
    res.json({ id: req.user.sub, role: req.user.role });
  }

  return { register, login, logout, me };
}

module.exports = { createAuthController };
