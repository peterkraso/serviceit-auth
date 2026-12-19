const { AppError } = require('./errors');

// Jedno miejsce zamiany błędów na odpowiedzi HTTP.
// Express 5 sam przekazuje tu wyjątki z funkcji asynchronicznych.
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Niepoprawny format danych (JSON)' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Błąd serwera' });
}

module.exports = { errorHandler };
