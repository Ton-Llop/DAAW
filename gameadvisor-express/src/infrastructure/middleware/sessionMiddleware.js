const session = require('express-session');
const MongoStore = require('connect-mongo').default;

// Las sesiones se guardan en MongoDB reutilizando el cliente de la conexión de Mongoose.
function createSessionMiddleware(config) {
  return session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ client: config.mongoClient, dbName: config.dbName }),
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 2 },
  });
}

module.exports = { createSessionMiddleware };
