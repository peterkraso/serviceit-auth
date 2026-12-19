const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../src/app');
const { loadConfig } = require('../src/config');

const config = loadConfig({ JWT_SECRET: 'sekret-tylko-do-testow', BCRYPT_SALT_ROUNDS: '4' });

test('niepoprawny JSON w żądaniu zwraca 400, a nie 500', async () => {
  const app = createApp({ userRepository: {}, config });
  const res = await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send('{"email": ');
  assert.equal(res.status, 400);
});

test('nieoczekiwany błąd zwraca 500 bez szczegółów technicznych', async (t) => {
  t.mock.method(process.stderr, 'write', () => true);
  const brokenRepository = {
    findByEmail: async () => {
      throw new Error('connection refused: db:5432');
    },
  };
  const app = createApp({ userRepository: brokenRepository, config });
  const res = await request(app).post('/api/auth/login').send({ email: 'a@b.pl', password: 'x' });
  assert.equal(res.status, 500);
  assert.equal(res.body.error, 'Błąd serwera');
  assert.ok(!JSON.stringify(res.body).includes('5432'));
});
