const { createApp } = require('./app');
const { InMemoryUserRepository } = require('./auth/userRepository');

const port = process.env.PORT || 3000;
const app = createApp({ userRepository: new InMemoryUserRepository() });

app.listen(port, () => console.log(`ServiceIT API działa na porcie ${port}`));
