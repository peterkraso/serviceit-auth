const crypto = require('node:crypto');

// Losowe dane testowe zamiast haseł wpisanych w kod – w repozytorium
// nie ma żadnego hasła, a każdy przebieg testów używa innych wartości.
function randomPassword(length = 16) {
  return crypto.randomBytes(length).toString('base64url').slice(0, length);
}

module.exports = { randomPassword };
