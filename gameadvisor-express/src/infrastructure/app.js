const path = require('path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const { connectMongo } = require('./mongo');
const gameRepository = require('./persistence/mongooseGameRepository');
const reviewRepository = require('./persistence/mongooseReviewRepository');
const userRepository = require('./persistence/mongooseUserRepository');
const BcryptPasswordHasher = require('./BcryptPasswordHasher');
const HttpOffersGateway = require('./HttpOffersGateway');
const GameUseCases = require('../application/usecases/GameUseCases');
const ReviewUseCases = require('../application/usecases/ReviewUseCases');
const AuthUseCases = require('../application/usecases/AuthUseCases');
const { createGameController } = require('../presentation/controllers/game.controller');
const { createUserController } = require('../presentation/controllers/user.controller');
const { createReviewController } = require('../presentation/controllers/review.controller');
const { createGameRouter } = require('../presentation/routes/gameRoutes');
const { createUserRouter } = require('../presentation/routes/userRoutes');
const { createReviewRouter } = require('../presentation/routes/reviewRoutes');
const { currentUser, notFound, errorHandler } = require('../presentation/middlewares');

// Raíz de composición: configuración, infraestructura, casos de uso y presentación.
const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017',
  dbName: process.env.DB_NAME || 'gameadvisor',
  offersApiUrl: process.env.OFFERS_API_URL || 'http://localhost:8080/game-offers-api',
  sessionSecret: process.env.SESSION_SECRET || 'gameadvisor-dev-secret-change-me',
};

const app = express();

// Archivos estáticos y vistas.
app.use(express.static(path.join(__dirname, '../presentation/public')));
app.set('port', config.port);
app.set('views', path.join(__dirname, '../presentation/views'));
app.set('view engine', 'pug');

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Conexión de los modelos Mongoose. Las consultas esperan a que se conecte.
connectMongo(config.mongoUri, config.dbName)
  .then(() => userRepository.init())
  .catch((error) => {
    console.error('No se pudo inicializar GameAdvisor:', error.message);
    process.exit(1);
  });

// Sesiones almacenadas en MongoDB mediante connect-mongo.
app.use(session({
  secret: config.sessionSecret,
  store: MongoStore.create({ mongoUrl: config.mongoUri, dbName: config.dbName }),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 2 },
}));
app.use(currentUser);

// Inyección de dependencias: repositorios -> casos de uso -> controladores.
const gameUseCases = new GameUseCases({
  gameRepository,
  reviewRepository,
  offersGateway: new HttpOffersGateway(config.offersApiUrl),
});
const reviewUseCases = new ReviewUseCases({ reviewRepository, gameRepository });
const authUseCases = new AuthUseCases({ userRepository, passwordHasher: new BcryptPasswordHasher() });

const gameController = createGameController(gameUseCases);
const userController = createUserController(authUseCases);
const reviewController = createReviewController(reviewUseCases, gameUseCases);

// Routers por entidad.
app.use(createGameRouter(gameController));
app.use(createUserRouter(userController));
app.use(createReviewRouter(reviewController));

// Tratamiento de errores.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
