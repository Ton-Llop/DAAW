const path = require('path');
const express = require('express');
const { connectMongo } = require('./mongo');
const { createSessionMiddleware } = require('./middleware/sessionMiddleware');
const errorHandlers = require('./errors/errorHandlers');
const gameRepository = require('./persistence/mongooseGameRepository');
const reviewRepository = require('./persistence/mongooseReviewRepository');
const userRepository = require('./persistence/mongooseUserRepository');
const BcryptPasswordHasher = require('./BcryptPasswordHasher');
const HttpOffersGateway = require('./HttpOffersGateway');
const { createGetAllGamesUseCase } = require('../application/usecases/getAllGamesUseCase');
const { createGetGameByIdUseCase } = require('../application/usecases/getGameByIdUseCase');
const { createGetGameDetailUseCase } = require('../application/usecases/getGameDetailUseCase');
const { createSearchGamesUseCase } = require('../application/usecases/searchGamesUseCase');
const { createGetTopGamesUseCase } = require('../application/usecases/getTopGamesUseCase');
const { createGameUseCase } = require('../application/usecases/createGameUseCase');
const { createUpdateGameUseCase } = require('../application/usecases/updateGameUseCase');
const { createDeleteGameUseCase } = require('../application/usecases/deleteGameUseCase');
const { createReviewUseCase } = require('../application/usecases/createReviewUseCase');
const { createUserUseCase } = require('../application/usecases/createUserUseCase');
const { createLoginUserUseCase } = require('../application/usecases/loginUserUseCase');
const { createGameController } = require('../presentation/controllers/game.controller');
const { createUserController } = require('../presentation/controllers/user.controller');
const { createReviewController } = require('../presentation/controllers/review.controller');
const { createGameRouter } = require('../presentation/routes/gameRoutes');
const { createUserRouter } = require('../presentation/routes/userRoutes');
const { createReviewRouter } = require('../presentation/routes/reviewRoutes');
const { localsMiddleware } = require('../presentation/middleware/localsMiddleware');

// Raíz de composición: configuración, infraestructura, casos de uso y presentación.
const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017',
  dbName: process.env.DB_NAME || 'gameadvisor',
  offersApiUrl: process.env.OFFERS_API_URL || 'http://localhost:8080/game-offers-api',
  sessionSecret: process.env.SESSION_SECRET || 'gameadvisor-dev-secret-change-me',
};

async function createApp() {
  // La conexión a MongoDB se establece antes de crear la aplicación.
  const connection = await connectMongo(config.mongoUri, config.dbName);
  await userRepository.init();

  const app = express();

  // Archivos estáticos y vistas.
  app.use(express.static(path.join(__dirname, '../presentation/public')));
  app.set('port', config.port);
  app.set('views', path.join(__dirname, '../presentation/views'));
  app.set('view engine', 'pug');

  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  // Sesiones almacenadas en MongoDB.
  app.use(createSessionMiddleware({
    sessionSecret: config.sessionSecret,
    mongoClient: connection.getClient(),
    dbName: config.dbName,
  }));
  app.use(localsMiddleware);

  // Component Wiring (Dependency Injection): repositorios -> casos de uso -> controladores.
  const offersGateway = new HttpOffersGateway(config.offersApiUrl);
  const passwordHasher = new BcryptPasswordHasher();

  const getAllGamesUseCase = createGetAllGamesUseCase(gameRepository);
  const getGameByIdUseCase = createGetGameByIdUseCase(gameRepository);
  const getGameDetailUseCase = createGetGameDetailUseCase(gameRepository, reviewRepository, offersGateway);
  const searchGamesUseCase = createSearchGamesUseCase(gameRepository);
  const getTopGamesUseCase = createGetTopGamesUseCase(reviewRepository);
  const gameCreationUseCase = createGameUseCase(gameRepository);
  const updateGameUseCase = createUpdateGameUseCase(gameRepository);
  const deleteGameUseCase = createDeleteGameUseCase(gameRepository, reviewRepository);
  const reviewCreationUseCase = createReviewUseCase(reviewRepository, gameRepository);
  const userCreationUseCase = createUserUseCase(userRepository, passwordHasher);
  const loginUserUseCase = createLoginUserUseCase(userRepository, passwordHasher);

  const gameController = createGameController(
    getAllGamesUseCase,
    getGameByIdUseCase,
    getGameDetailUseCase,
    searchGamesUseCase,
    getTopGamesUseCase,
    gameCreationUseCase,
    updateGameUseCase,
    deleteGameUseCase,
  );
  const userController = createUserController(userCreationUseCase, loginUserUseCase);
  const reviewController = createReviewController(reviewCreationUseCase, getGameDetailUseCase);

  // Routers por entidad.
  app.use(createGameRouter(gameController));
  app.use(createUserRouter(userController));
  app.use(createReviewRouter(reviewController));

  // Tratamiento de errores (siempre después de los routers).
  app.use(errorHandlers.notFound);
  app.use(errorHandlers.errorHandler);
  return app;
}

module.exports = createApp;
