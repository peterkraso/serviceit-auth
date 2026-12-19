const { createApp } = require('./app');
const { loadConfig } = require('./config');
const { InMemoryUserRepository } = require('./auth/userRepository');

const config = loadConfig();
const app = createApp({ userRepository: new InMemoryUserRepository(), config });

app.listen(config.port, () => {
  console.log(`ServiceIT API działa na porcie ${config.port}`);
});
