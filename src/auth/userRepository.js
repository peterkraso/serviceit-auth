// Repozytorium użytkowników przechowywane w pamięci.
// W wersji produkcyjnej zastępowane implementacją dla PostgreSQL
// o tym samym interfejsie (findByEmail, create).
class InMemoryUserRepository {
  constructor() {
    this.users = new Map();
    this.nextId = 1;
  }

  async findByEmail(email) {
    return this.users.get(email) ?? null;
  }

  async create({ email, passwordHash, firstName, lastName, role }) {
    const user = { id: this.nextId++, email, passwordHash, firstName, lastName, role };
    this.users.set(email, user);
    return user;
  }
}

module.exports = { InMemoryUserRepository };
