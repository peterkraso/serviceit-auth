const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../src/app');
const { InMemoryUserRepository } = require('../src/auth/userRepository');
const { loadConfig } = require('../src/config');
const { randomPassword } = require('./helpers');

const validUser = {
  email: 'jan.kowalski@example.com',
  password: randomPassword(),
  firstName: 'Jan',
  lastName: 'Kowalski',
};

const wrongPassword = randomPassword();

const testConfig = loadConfig({ JWT_SECRET: 'sekret-tylko-do-testow', BCRYPT_SALT_ROUNDS: '4' });

let app;
beforeEach(() => {
  app = createApp({ userRepository: new InMemoryUserRepository(), config: testConfig });
});

async function registerAndLogin() {
  await request(app).post('/api/auth/register').send(validUser);
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: validUser.email, password: validUser.password });
  return res.body.token;
}

test('rejestracja z poprawnymi danymi tworzy konto z rolą KLIENT', async () => {
  const res = await request(app).post('/api/auth/register').send(validUser);
  assert.equal(res.status, 201);
  assert.equal(res.body.role, 'KLIENT');
  assert.equal(res.body.passwordHash, undefined);
});

test('rejestracja z niepoprawnym e-mailem zwraca 400', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ ...validUser, email: 'brak-malpy' });
  assert.equal(res.status, 400);
});

test('rejestracja ze zbyt krótkim hasłem zwraca 400', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ ...validUser, password: randomPassword(7) });
  assert.equal(res.status, 400);
});

test('ponowna rejestracja tego samego e-maila zwraca 409', async () => {
  await request(app).post('/api/auth/register').send(validUser);
  const res = await request(app)
    .post('/api/auth/register')
    .send({ ...validUser, email: 'JAN.KOWALSKI@example.com' });
  assert.equal(res.status, 409);
});

test('logowanie poprawnymi danymi zwraca token', async () => {
  const token = await registerAndLogin();
  assert.ok(token);
  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.role, 'KLIENT');
});

test('logowanie niepoprawnym hasłem zwraca 401', async () => {
  await request(app).post('/api/auth/register').send(validUser);
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: validUser.email, password: wrongPassword });
  assert.equal(res.status, 401);
  assert.equal(res.body.token, undefined);
});

test('logowanie na nieistniejące konto daje ten sam komunikat co złe hasło', async () => {
  await request(app).post('/api/auth/register').send(validUser);
  const wrongPasswordRes = await request(app)
    .post('/api/auth/login')
    .send({ email: validUser.email, password: wrongPassword });
  const noAccount = await request(app)
    .post('/api/auth/login')
    .send({ email: 'nikt@example.com', password: wrongPassword });
  assert.equal(noAccount.status, 401);
  assert.equal(noAccount.body.error, wrongPasswordRes.body.error);
});

test('aplikacja nie startuje bez JWT_SECRET', () => {
  assert.throws(() => loadConfig({}), /JWT_SECRET/);
});

test('po wylogowaniu token przestaje działać', async () => {
  const token = await registerAndLogin();
  const out = await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${token}`);
  assert.equal(out.status, 204);
  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  assert.equal(me.status, 401);
});

test('dostęp do chronionego endpointu bez tokenu zwraca 401', async () => {
  const res = await request(app).get('/api/auth/me');
  assert.equal(res.status, 401);
});
