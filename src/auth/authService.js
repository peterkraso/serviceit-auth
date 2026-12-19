const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

async function register(userRepository, { email, password, firstName, lastName }) {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw new Error('EMAIL_TAKEN');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return userRepository.create({ email, passwordHash, firstName, lastName, role: 'KLIENT' });
}

async function login(userRepository, { email, password }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }
  const passwordOk = await bcrypt.compare(password, user.passwordHash);
  if (!passwordOk) {
    throw new Error('WRONG_PASSWORD');
  }
  const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
  return { token, user };
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { register, login, verifyToken };
