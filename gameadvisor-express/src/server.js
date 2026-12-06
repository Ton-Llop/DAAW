const createApp = require('./infrastructure/app');

createApp()
  .then((app) => {
    const port = app.get('port');
    app.listen(port, () => {
      console.log(`Servidor corriendo en puerto ${port}...`);
    });
  })
  .catch((error) => {
    console.error('No se pudo inicializar GameAdvisor:', error.message);
    process.exit(1);
  });
