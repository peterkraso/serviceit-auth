const bcrypt = require('bcryptjs');

async function register(userRepository, { email, password, firstName, lastName }) {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw new Error('EMAIL_TAKEN');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return userRepository.create({ email, passwordHash, firstName, lastName, role: 'KLIENT' });
}

module.exports = { register };
