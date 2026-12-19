const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../src/app');
const { InMemoryUserRepository } = require('../src/auth/userRepository');

const validUser = {
  email: 'jan.kowalski@example.com',
  password: 'BezpieczneHaslo1',
  firstName: 'Jan',
  lastName: 'Kowalski',
};

let app;
beforeEach(() => {
  app = createApp({ userRepository: new InMemoryUserRepository() });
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
    .send({ ...validUser, password: 'krotkie' });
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
    .send({ email: validUser.email, password: 'ZleHaslo123' });
  assert.equal(res.status, 401);
  assert.equal(res.body.token, undefined);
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
