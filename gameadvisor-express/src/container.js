// Raíz de composición: único sitio que conoce todas las capas y las conecta.
const MongoStore = require('connect-mongo');
const { connectMongo } = require('./infrastructure/mongo');
const MongoGameRepository = require('./infrastructure/MongoGameRepository');
const MongoReviewRepository = require('./infrastructure/MongoReviewRepository');
const MongoUserRepository = require('./infrastructure/MongoUserRepository');
const BcryptPasswordHasher = require('./infrastructure/BcryptPasswordHasher');
const HttpOffersGateway = require('./infrastructure/HttpOffersGateway');
const GameUseCases = require('./application/GameUseCases');
const ReviewUseCases = require('./application/ReviewUseCases');
const AuthUseCases = require('./application/AuthUseCases');

const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017',
  dbName: process.env.DB_NAME || 'gameadvisor',
  offersApiUrl: process.env.OFFERS_API_URL || 'http://localhost:8080/game-offers-api',
  sessionSecret: process.env.SESSION_SECRET || 'gameadvisor-dev-secret-change-me',
};

async function buildContainer() {
  const client = await connectMongo(config.mongoUri);
  const db = client.db(config.dbName);

  const gameRepository = new MongoGameRepository(db);
  const reviewRepository = new MongoReviewRepository(db);
  const userRepository = new MongoUserRepository(db);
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
  const sessionStore = MongoStore.create({ client, dbName: config.dbName });

  return { config, client, db, useCases, sessionStore };
}

module.exports = { buildContainer, config };
