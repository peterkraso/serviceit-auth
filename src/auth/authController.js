const authService = require('./authService');
const { ValidationError } = require('../errors');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createAuthController(userRepository, tokenBlacklist) {
  async function register(req, res) {
    const { email, password, firstName, lastName } = req.body ?? {};

    if (!email || !EMAIL_REGEX.test(email)) {
      throw new ValidationError('Niepoprawny adres e-mail');
    }
    if (!password || password.length < 8) {
      throw new ValidationError('Hasło musi mieć co najmniej 8 znaków');
    }
    if (!firstName || !lastName) {
      throw new ValidationError('Imię i nazwisko są wymagane');
    }

    const user = await authService.register(userRepository, {
      email: email.toLowerCase(),
      password,
      firstName,
      lastName,
    });
    res.status(201).json({ id: user.id, email: user.email, role: user.role });
  }

  async function login(req, res) {
    const { email, password } = req.body ?? {};

    if (!email || !EMAIL_REGEX.test(email)) {
      throw new ValidationError('Niepoprawny adres e-mail');
    }
    if (!password) {
      throw new ValidationError('Hasło jest wymagane');
    }

    const { token, user } = await authService.login(userRepository, {
      email: email.toLowerCase(),
      password,
    });
    res.status(200).json({ token, user: { id: user.id, email: user.email, role: user.role } });
  }

  function logout(req, res) {
    tokenBlacklist.add(req.token, req.user.exp * 1000);
    res.status(204).send();
  }

  return { register, login, logout };
}

module.exports = { createAuthController };
