const { AppError } = require('./errors');
const { logger } = require('./logger');

// Jedno miejsce zamiany błędów na odpowiedzi HTTP.
// Express 5 sam przekazuje tu wyjątki z funkcji asynchronicznych.
// Express rozpoznaje middleware błędów po 4 parametrach, dlatego _next
// musi zostać w sygnaturze, mimo że nie jest używany.
function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Niepoprawny format danych (JSON)' });
  }
  logger.error('Nieobsłużony błąd', { method: req.method, path: req.path, error: err.message, stack: err.stack });
  return res.status(500).json({ error: 'Błąd serwera' });
}

module.exports = { errorHandler };
