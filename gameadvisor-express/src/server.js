const { buildContainer } = require('./container');
const createApp = require('./presentation/app');

buildContainer()
  .then(({ config, useCases, sessionStore }) => {
    const app = createApp({ useCases, sessionStore, sessionSecret: config.sessionSecret });
    app.listen(config.port, () => console.log(`GameAdvisor en http://localhost:${config.port}`));
  })
  .catch((err) => {
    console.error('No se pudo arrancar GameAdvisor:', err.message);
    process.exit(1);
  });
