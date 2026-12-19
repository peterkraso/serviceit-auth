const authService = require('./authService');

function createRequireAuth(tokenBlacklist) {
  return function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token || tokenBlacklist.has(token)) {
      return res.status(401).json({ error: 'Wymagane zalogowanie' });
    }
    try {
      req.user = authService.verifyToken(token);
      req.token = token;
      return next();
    } catch {
      return res.status(401).json({ error: 'Sesja wygasła – zaloguj się ponownie' });
    }
  };
}

module.exports = { createRequireAuth };
