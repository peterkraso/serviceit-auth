const authService = require('./authService');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createAuthController(userRepository) {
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

  return { register };
}

module.exports = { createAuthController };
