const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateLogin } = require('../src/auth/validators');

const pass = 'x'.repeat(10);

test('poprawne adresy e-mail są akceptowane i normalizowane', () => {
  assert.equal(validateLogin({ email: ' Jan.Kowalski@Example.com ', password: pass }).email, 'jan.kowalski@example.com');
  assert.equal(validateLogin({ email: 'a@b.pl', password: pass }).email, 'a@b.pl');
});

test('niepoprawne adresy e-mail są odrzucane', () => {
  for (const email of ['brak-malpy', '@example.com', 'a@@b.pl', 'a@b', 'a@b.', 'a b@c.pl', 'a@.pl']) {
    assert.throws(() => validateLogin({ email, password: pass }), /e-mail/, email);
  }
});

test('bardzo długi złośliwy adres jest odrzucany natychmiast (ochrona przed ReDoS)', () => {
  const start = process.hrtime.bigint();
  assert.throws(() => validateLogin({ email: 'a@' + 'a.'.repeat(50000) + '!', password: pass }));
  const ms = Number(process.hrtime.bigint() - start) / 1e6;
  assert.ok(ms < 50, `walidacja trwała ${ms} ms`);
});
