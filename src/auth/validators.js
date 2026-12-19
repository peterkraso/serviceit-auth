const { ValidationError } = require('../errors');

const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 8;

// Sprawdzenie liniowe zamiast wyrażenia regularnego z nawrotami (ryzyko ReDoS).
function isValidEmail(email) {
  if (email.length > MAX_EMAIL_LENGTH || /\s/.test(email)) return false;
  const at = email.indexOf('@');
  if (at < 1 || at !== email.lastIndexOf('@')) return false;
  const domain = email.slice(at + 1);
  const dot = domain.lastIndexOf('.');
  return dot > 0 && dot < domain.length - 1;
}

function normalizeEmail(email) {
  if (typeof email !== 'string' || !isValidEmail(email.trim())) {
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
