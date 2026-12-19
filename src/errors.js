// Błędy aplikacji niosą kod HTTP i komunikat dla użytkownika.
class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(400, message);
  }
}

class ConflictError extends AppError {
  constructor(message) {
    super(409, message);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Wymagane zalogowanie') {
    super(401, message);
  }
}

module.exports = { AppError, ValidationError, ConflictError, UnauthorizedError };
