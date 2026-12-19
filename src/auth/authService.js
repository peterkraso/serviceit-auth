const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ConflictError, UnauthorizedError } = require('../errors');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

async function register(userRepository, { email, password, firstName, lastName }) {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw new ConflictError('Konto z tym adresem e-mail już istnieje');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return userRepository.create({ email, passwordHash, firstName, lastName, role: 'KLIENT' });
}

async function login(userRepository, { email, password }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new UnauthorizedError('Nie znaleziono użytkownika');
  }
  const passwordOk = await bcrypt.compare(password, user.passwordHash);
  if (!passwordOk) {
    throw new UnauthorizedError('Nieprawidłowe hasło');
  }
  const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
  return { token, user };
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { register, login, verifyToken };
