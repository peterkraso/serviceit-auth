const { createApp } = require('./app');
const { loadConfig } = require('./config');
const { InMemoryUserRepository } = require('./auth/userRepository');
const { logger } = require('./logger');

const config = loadConfig();
const app = createApp({ userRepository: new InMemoryUserRepository(), config });

app.listen(config.port, () => {
  logger.info('ServiceIT API uruchomione', { port: config.port });
});
