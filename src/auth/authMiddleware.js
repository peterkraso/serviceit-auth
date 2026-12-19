const { UnauthorizedError } = require('../errors');

function extractBearerToken(header = '') {
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

function createRequireAuth(authService, tokenBlacklist) {
  return function requireAuth(req, res, next) {
    const token = extractBearerToken(req.headers.authorization);
    if (!token || tokenBlacklist.has(token)) {
      throw new UnauthorizedError();
    }
    try {
      req.user = authService.verifyToken(token);
    } catch {
      throw new UnauthorizedError('Sesja wygasła – zaloguj się ponownie');
    }
    req.token = token;
    next();
  };
}

module.exports = { createRequireAuth };
