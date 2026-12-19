// Lista unieważnionych tokenów (wylogowanie). Wpis usuwany po wygaśnięciu tokenu.
class TokenBlacklist {
  constructor() {
    this.tokens = new Map();
  }

  add(token, expiresAtMs) {
    this.tokens.set(token, expiresAtMs);
  }

  has(token) {
    const expiresAt = this.tokens.get(token);
    if (expiresAt === undefined) return false;
    if (expiresAt < Date.now()) {
      this.tokens.delete(token);
      return false;
    }
    return true;
  }
}

module.exports = { TokenBlacklist };
