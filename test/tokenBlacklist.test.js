const { test } = require('node:test');
const assert = require('node:assert/strict');
const { TokenBlacklist } = require('../src/auth/tokenBlacklist');

test('wygasłe tokeny są usuwane z listy przy dodawaniu kolejnych', () => {
  let now = 1000;
  const list = new TokenBlacklist(() => now);
  list.add('a', 2000);
  list.add('b', 2000);
  assert.equal(list.size, 2);
  now = 3000;
  list.add('c', 5000);
  assert.equal(list.size, 1);
  assert.equal(list.has('a'), false);
  assert.equal(list.has('c'), true);
});
