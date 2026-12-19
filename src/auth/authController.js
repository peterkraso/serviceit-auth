const authService = require('./authService');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createAuthController(userRepository, tokenBlacklist) {
  async function register(req, res) {
    try {
      const { email, password, firstName, lastName } = req.body ?? {};

      if (!email || !EMAIL_REGEX.test(email)) {
        return res.status(400).json({ error: 'Niepoprawny adres e-mail' });
      }
      if (!password || password.length < 8) {
        return res.status(400).json({ error: 'Hasło musi mieć co najmniej 8 znaków' });
      }
      if (!firstName || !lastName) {
        return res.status(400).json({ error: 'Imię i nazwisko są wymagane' });
      }

      const user = await authService.register(userRepository, {
        email: email.toLowerCase(),
        password,
        firstName,
        lastName,
      });
      return res.status(201).json({ id: user.id, email: user.email, role: user.role });
    } catch (err) {
      if (err.message === 'EMAIL_TAKEN') {
        return res.status(409).json({ error: 'Konto z tym adresem e-mail już istnieje' });
      }
      return res.status(500).json({ error: 'Błąd serwera' });
    }
  }

  async function login(req, res) {
    try {
      const { email, password } = req.body ?? {};

      if (!email || !EMAIL_REGEX.test(email)) {
        return res.status(400).json({ error: 'Niepoprawny adres e-mail' });
      }
      if (!password) {
        return res.status(400).json({ error: 'Hasło jest wymagane' });
      }

      const { token, user } = await authService.login(userRepository, {
        email: email.toLowerCase(),
        password,
      });
      return res.status(200).json({ token, user: { id: user.id, email: user.email, role: user.role } });
    } catch (err) {
      if (err.message === 'USER_NOT_FOUND') {
        return res.status(401).json({ error: 'Nie znaleziono użytkownika' });
      }
      if (err.message === 'WRONG_PASSWORD') {
        return res.status(401).json({ error: 'Nieprawidłowe hasło' });
      }
      return res.status(500).json({ error: 'Błąd serwera' });
    }
  }

  function logout(req, res) {
    tokenBlacklist.add(req.token, req.user.exp * 1000);
    return res.status(204).send();
  }

  return { register, login, logout };
}

module.exports = { createAuthController };
