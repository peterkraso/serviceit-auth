// Konfiguracja z zmiennych środowiskowych. Sekrety nigdy nie są zapisane w kodzie.
function loadConfig(env = process.env) {
  if (!env.JWT_SECRET) {
    throw new Error('Brak zmiennej środowiskowej JWT_SECRET – uzupełnij plik .env');
  }
  return {
    port: Number(env.PORT) || 3000,
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN || '1h',
    bcryptSaltRounds: Number(env.BCRYPT_SALT_ROUNDS) || 12,
  };
}

module.exports = { loadConfig };
