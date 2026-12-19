// Lista unieważnionych tokenów (wylogowanie).
// Token jest trzymany tylko do czasu wygaśnięcia – później i tak jest nieważny.
class TokenBlacklist {
  constructor(now = () => Date.now()) {
    this.tokens = new Map();
    this.now = now;
  }

  add(token, expiresAtMs) {
    this.removeExpired();
    this.tokens.set(token, expiresAtMs);
  }

  has(token) {
    const expiresAt = this.tokens.get(token);
    return expiresAt !== undefined && expiresAt >= this.now();
  }

  removeExpired() {
    const now = this.now();
    for (const [token, expiresAt] of this.tokens) {
      if (expiresAt < now) this.tokens.delete(token);
    }
  }

  get size() {
    return this.tokens.size;
  }
}

module.exports = { TokenBlacklist };
