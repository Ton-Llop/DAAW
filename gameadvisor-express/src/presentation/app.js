const path = require('path');
const express = require('express');
const session = require('express-session');
const { createGameController } = require('./controllers/game.controller');
const { createUserController } = require('./controllers/user.controller');
const { createReviewController } = require('./controllers/review.controller');
const { createGameRouter } = require('./routes/gameRoutes');
const { createUserRouter } = require('./routes/userRoutes');
const { createReviewRouter } = require('./routes/reviewRoutes');
const { currentUser, notFound, errorHandler } = require('./middlewares');

// Raíz de composición de presentación: inyecta los casos de uso en los
// controladores y los controladores en sus routers.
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

  const gameController = createGameController(useCases.gameUseCases);
  const userController = createUserController(useCases.authUseCases);
  const reviewController = createReviewController(useCases.reviewUseCases, useCases.gameUseCases);

  app.use(createGameRouter(gameController));
  app.use(createUserRouter(userController));
  app.use(createReviewRouter(reviewController));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
