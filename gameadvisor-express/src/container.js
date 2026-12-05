// Compone la infraestructura y los casos de uso. app.js compone la presentación.
const MongoStore = require('connect-mongo');
const { connectMongo } = require('./infrastructure/mongo');
const gameRepository = require('./infrastructure/persistence/mongooseGameRepository');
const reviewRepository = require('./infrastructure/persistence/mongooseReviewRepository');
const userRepository = require('./infrastructure/persistence/mongooseUserRepository');
const BcryptPasswordHasher = require('./infrastructure/BcryptPasswordHasher');
const HttpOffersGateway = require('./infrastructure/HttpOffersGateway');
const GameUseCases = require('./application/usecases/GameUseCases');
const ReviewUseCases = require('./application/usecases/ReviewUseCases');
const AuthUseCases = require('./application/usecases/AuthUseCases');

const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017',
  dbName: process.env.DB_NAME || 'gameadvisor',
  offersApiUrl: process.env.OFFERS_API_URL || 'http://localhost:8080/game-offers-api',
  sessionSecret: process.env.SESSION_SECRET || 'gameadvisor-dev-secret-change-me',
};

async function buildContainer() {
  const connection = await connectMongo(config.mongoUri, config.dbName);
  await userRepository.init();

  const useCases = {
    gameUseCases: new GameUseCases({
      gameRepository,
      reviewRepository,
      offersGateway: new HttpOffersGateway(config.offersApiUrl),
    }),
    reviewUseCases: new ReviewUseCases({ reviewRepository, gameRepository }),
    authUseCases: new AuthUseCases({ userRepository, passwordHasher: new BcryptPasswordHasher() }),
  };

  // Sesiones almacenadas en el servidor (colección "sessions" de MongoDB).
  const sessionStore = MongoStore.create({ client: connection.getClient(), dbName: connection.name });

  return { config, connection, useCases, sessionStore };
}

module.exports = { buildContainer, config };
