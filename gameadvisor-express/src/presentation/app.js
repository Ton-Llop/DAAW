const path = require('path');
const express = require('express');
const session = require('express-session');
const gameRoutes = require('./routes/gameRoutes');
const authRoutes = require('./routes/authRoutes');
const apiRoutes = require('./routes/apiRoutes');
const { currentUser, notFound, errorHandler } = require('./middlewares');

// Construye la app Express a partir de los casos de uso ya creados (inyectados).
function createApp({ useCases, sessionStore, sessionSecret }) {
  const app = express();
  app.set('views', path.join(__dirname, 'views'));
  app.set('view engine', 'pug');

  app.use(express.static(path.join(__dirname, 'public')));
  app.use(express.urlencoded({ extended: false }));
  app.use(session({
    secret: sessionSecret,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 2 },
  }));
  app.use(currentUser);

  app.use('/api/v1', apiRoutes(useCases));
  app.use(authRoutes(useCases));
  app.use(gameRoutes(useCases));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
