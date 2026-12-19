const { ValidationError } = require('../errors');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function normalizeEmail(email) {
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    throw new ValidationError('Niepoprawny adres e-mail');
  }
  return email.trim().toLowerCase();
}

function requireText(value, message) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(message);
  }
  return value.trim();
}

function validateRegistration(body = {}) {
  const password = requireText(body.password, 'Hasło jest wymagane');
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new ValidationError(`Hasło musi mieć co najmniej ${MIN_PASSWORD_LENGTH} znaków`);
  }
  return {
    email: normalizeEmail(body.email),
    password,
    firstName: requireText(body.firstName, 'Imię jest wymagane'),
    lastName: requireText(body.lastName, 'Nazwisko jest wymagane'),
  };
}

function validateLogin(body = {}) {
  return {
    email: normalizeEmail(body.email),
    password: requireText(body.password, 'Hasło jest wymagane'),
  };
}

module.exports = { validateRegistration, validateLogin };
