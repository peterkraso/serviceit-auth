const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ConflictError, UnauthorizedError } = require('../errors');

const INVALID_CREDENTIALS = 'Nieprawidłowy e-mail lub hasło';
const DEFAULT_ROLE = 'KLIENT';

function createAuthService(userRepository, config) {
  async function register({ email, password, firstName, lastName }) {
    if (await userRepository.findByEmail(email)) {
      throw new ConflictError('Konto z tym adresem e-mail już istnieje');
    }
    const passwordHash = await bcrypt.hash(password, config.bcryptSaltRounds);
    return userRepository.create({ email, passwordHash, firstName, lastName, role: DEFAULT_ROLE });
  }

  async function login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    console.log('DEBUG login', email, password);
    const passwordOk = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!passwordOk) {
      // Ten sam komunikat dla obu przypadków – nie zdradzamy, czy konto istnieje.
      throw new UnauthorizedError(INVALID_CREDENTIALS);
    }
    const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    });
    return { token, user };
  }

  function verifyToken(token) {
    return jwt.verify(token, config.jwtSecret);
  }

  return { register, login, verifyToken };
}

module.exports = { createAuthService };
