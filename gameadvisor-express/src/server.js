const app = require('./infrastructure/app');
const PORT = app.get('port');

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}...`);
});
